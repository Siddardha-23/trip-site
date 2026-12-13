// /api/receipts — receipts attached to expenses. Open to anyone with the link,
// like expenses themselves. Files go to the PRIVATE "receipts" bucket through
// the service-role key and are only ever handed out as short-lived signed URLs.
//   GET                      -> { available, receipts: Receipt[] }
//   POST multipart(expenseId, file)  -> { receipt }
//   DELETE ?path=<object name>       -> { ok }
import { NextResponse, connection } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import {
  EXPENSE_ID_RE,
  MAX_RECEIPT_BYTES,
  MAX_RECEIPTS_PER_EXPENSE,
  RECEIPTS_BUCKET,
  parseReceiptPath,
  receiptPath,
  sniffReceipt,
  type Receipt,
} from "@/lib/money/receipt-paths";

/** Signed links stay valid this long (seconds). */
const LINK_TTL = 60 * 60 * 6;
/** Hard cap on files in the bucket, so an open endpoint can't fill it. */
const MAX_FILES = 500;

type Client = NonNullable<ReturnType<typeof createServiceRoleClient>>;

const noStore = { "Cache-Control": "no-store" };

interface StoredObject {
  name: string;
  metadata?: { size?: number; mimetype?: string } | null;
}

async function listAll(client: Client): Promise<StoredObject[]> {
  const { data, error } = await client.storage
    .from(RECEIPTS_BUCKET)
    .list("", { limit: 1000, sortBy: { column: "created_at", order: "asc" } });
  if (error) {
    // No bucket yet means no receipts yet.
    if (/not found/i.test(error.message)) return [];
    throw error;
  }
  return (data ?? []).filter((o) => parseReceiptPath(o.name));
}

async function ensureBucket(client: Client) {
  const { error } = await client.storage.getBucket(RECEIPTS_BUCKET);
  if (!error) return;
  const created = await client.storage.createBucket(RECEIPTS_BUCKET, {
    public: false,
    fileSizeLimit: MAX_RECEIPT_BYTES,
    allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"],
  });
  if (created.error && !/already exists/i.test(created.error.message)) throw created.error;
}

async function toReceipts(client: Client, objects: StoredObject[]): Promise<Receipt[]> {
  if (objects.length === 0) return [];
  const { data, error } = await client.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrls(objects.map((o) => o.name), LINK_TTL);
  if (error) throw error;
  const urlByPath = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return objects.flatMap((o) => {
    const parsed = parseReceiptPath(o.name);
    const url = urlByPath.get(o.name);
    if (!parsed || !url) return [];
    return [{
      path: o.name,
      expenseId: parsed.expenseId,
      name: parsed.name,
      type: o.metadata?.mimetype ?? "application/octet-stream",
      size: o.metadata?.size ?? 0,
      url,
    }];
  });
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: noStore });
}

export async function GET() {
  await connection();
  const client = createServiceRoleClient();
  if (!client) return NextResponse.json({ available: false, receipts: [] }, { headers: noStore });
  try {
    const receipts = await toReceipts(client, await listAll(client));
    return NextResponse.json({ available: true, receipts }, { headers: noStore });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Couldn't load receipts.", 500);
  }
}

export async function POST(request: Request) {
  const client = createServiceRoleClient();
  if (!client) return fail("Receipts need the live database.", 503);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Send the file as a form upload.", 400);
  }
  const expenseId = form.get("expenseId");
  const file = form.get("file");
  if (typeof expenseId !== "string" || !EXPENSE_ID_RE.test(expenseId)) return fail("Bad expense id.", 400);
  if (!(file instanceof File)) return fail("No file attached.", 400);
  if (file.size === 0) return fail("That file is empty.", 400);
  if (file.size > MAX_RECEIPT_BYTES) return fail("Receipts must be under 4 MB. Try a photo or a smaller PDF.", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffReceipt(bytes);
  if (!kind) return fail("Only photos (JPG, PNG, WebP, HEIC) and PDFs can be attached.", 415);

  const { data: expense, error: expenseError } = await client
    .from("expenses")
    .select("id")
    .eq("id", expenseId)
    .maybeSingle();
  if (expenseError) return fail(expenseError.message, 500);
  if (!expense) return fail("Save the expense first, then attach the receipt.", 404);

  try {
    await ensureBucket(client);
    const existing = await listAll(client);
    if (existing.length >= MAX_FILES) return fail("The receipts folder is full.", 507);
    if (existing.filter((o) => o.name.startsWith(`${expenseId}__`)).length >= MAX_RECEIPTS_PER_EXPENSE) {
      return fail(`An expense can have at most ${MAX_RECEIPTS_PER_EXPENSE} receipts.`, 409);
    }
    const path = receiptPath(expenseId, file.name || "receipt", kind.ext);
    const { error } = await client.storage
      .from(RECEIPTS_BUCKET)
      .upload(path, bytes, { contentType: kind.type, upsert: false });
    if (error) throw error;
    const [receipt] = await toReceipts(client, [{ name: path, metadata: { size: bytes.length, mimetype: kind.type } }]);
    return NextResponse.json({ receipt }, { headers: noStore });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Upload failed.", 500);
  }
}

export async function DELETE(request: Request) {
  const client = createServiceRoleClient();
  if (!client) return fail("Receipts need the live database.", 503);
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!parseReceiptPath(path)) return fail("Bad receipt path.", 400);
  const { error } = await client.storage.from(RECEIPTS_BUCKET).remove([path]);
  if (error) return fail(error.message, 500);
  return NextResponse.json({ ok: true }, { headers: noStore });
}
