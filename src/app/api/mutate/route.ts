// POST /api/mutate — service-role writes. Everything is editor-gated except
// expenses, which anyone in the group can add, edit or delete (Splitwise-style);
// those records are always validated here so the open endpoint can't store junk.
// Deleting an expense also deletes its receipts.
// Body: { op: "upsert", entity, record } | { op: "remove", entity, id }.
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { EDITOR_COOKIE, EDITOR_COOKIE_VALUE } from "@/lib/auth/editor";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { TABLE_NAMES } from "@/lib/data/entities";
import type { EntityName } from "@/lib/data/entities";
import { recordToRow, rowToRecord } from "@/lib/data/mapping";
import { splitProblem } from "@/lib/money/split";
import { RECEIPTS_BUCKET } from "@/lib/money/receipt-paths";
import type { ExpenseSplit } from "@/lib/types";

const VALID_ENTITIES = new Set<string>(Object.keys(TABLE_NAMES));

type MutateBody =
  | { op: "upsert"; entity: string; record: Record<string, unknown> }
  | { op: "remove"; entity: string; id: string };

/** Entities anyone with the link may write, without unlocking editor mode. */
const OPEN_ENTITIES = new Set<string>(["expenses"]);

/** Returns an error message when an expense record is malformed, else null. */
function invalidExpense(record: Record<string, unknown>): string | null {
  const { id, description, amount, payerId, participantIds, date, category, currency } = record;
  if (typeof id !== "string" || !/^expense-[a-z0-9-]{4,40}$/i.test(id)) return "Bad expense id.";
  if (typeof description !== "string" || !description.trim() || description.length > 120) return "Description must be 1-120 characters.";
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || amount > 50000) return "Amount must be between $0 and $50,000.";
  if (typeof payerId !== "string" || payerId.length > 40) return "Pick who paid.";
  if (!Array.isArray(participantIds) || participantIds.length === 0 || participantIds.length > 20 || participantIds.some((p) => typeof p !== "string" || p.length > 40)) return "Pick who shares it.";
  if (new Set(participantIds).size !== participantIds.length) return "Someone is listed twice.";
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "Bad date.";
  if (typeof category !== "string" || category.length > 30) return "Bad category.";
  if (currency !== undefined && currency !== "USD") return "USD only.";
  const split = record.split as ExpenseSplit | null | undefined;
  if (split !== undefined && split !== null && (typeof split !== "object" || Array.isArray(split))) return "Bad split.";
  return splitProblem(amount, participantIds as string[], split ?? null);
}

/** Only these keys of an expense are stored. */
const EXPENSE_KEYS = ["id", "description", "amount", "currency", "date", "payerId", "participantIds", "category", "split"];

/** PostgREST error for a column the table doesn't have (migration not run yet). */
function missingColumn(error: { code?: string; message?: string }, column: string): boolean {
  return error.code === "PGRST204" && (error.message ?? "").includes(`'${column}'`);
}

export async function POST(request: Request) {
  let body: MutateBody;
  try {
    body = (await request.json()) as MutateBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body || !VALID_ENTITIES.has(body.entity)) {
    return NextResponse.json({ error: "Unknown entity." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const canEdit =
    cookieStore.get(EDITOR_COOKIE)?.value === EDITOR_COOKIE_VALUE;
  const open = OPEN_ENTITIES.has(body.entity);
  if (!canEdit && !open) {
    return NextResponse.json({ error: "Editor mode required." }, { status: 403 });
  }
  if (body.entity === "expenses") {
    if (body.op === "upsert") {
      const problem = invalidExpense(body.record ?? {});
      if (problem) return NextResponse.json({ error: problem }, { status: 400 });
      body.record = Object.fromEntries(Object.entries(body.record).filter(([k]) => EXPENSE_KEYS.includes(k)));
    } else if (body.op === "remove") {
      if (typeof body.id !== "string" || !body.id.startsWith("expense-")) {
        return NextResponse.json({ error: "Bad expense id." }, { status: 400 });
      }
    }
  }

  const client = createServiceRoleClient();
  if (!client) {
    return NextResponse.json(
      { error: "Writes are unavailable: Supabase is not configured." },
      { status: 503 },
    );
  }

  const table = TABLE_NAMES[body.entity as EntityName];

  if (body.op === "upsert") {
    const row = recordToRow(body.record);
    let { data, error } = await client.from(table).upsert(row).select("*").single();
    // Before migration 0005 the expenses table has no "split" column. An equal
    // split doesn't need it, so save without; an unequal one can't be stored yet.
    if (error && body.entity === "expenses" && missingColumn(error, "split")) {
      if (row.split != null) {
        return NextResponse.json(
          { error: "Unequal splits need a one-time database update (migration 0005). Split it equally for now." },
          { status: 409 },
        );
      }
      delete row.split;
      ({ data, error } = await client.from(table).upsert(row).select("*").single());
    }
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ record: rowToRecord(data) });
  }

  if (body.op === "remove") {
    const { error } = await client.from(table).delete().eq("id", body.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (body.entity === "expenses") await removeReceipts(client, body.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown operation." }, { status: 400 });
}

/** Delete every receipt file attached to an expense. Best effort. */
async function removeReceipts(client: NonNullable<ReturnType<typeof createServiceRoleClient>>, expenseId: string) {
  const prefix = `${expenseId}__`;
  const { data, error } = await client.storage.from(RECEIPTS_BUCKET).list("", { limit: 100, search: prefix });
  if (error || !data) return;
  const paths = data.map((o) => o.name).filter((name) => name.startsWith(prefix));
  if (paths.length > 0) await client.storage.from(RECEIPTS_BUCKET).remove(paths);
}
