// Receipt files live in the private Supabase Storage bucket "receipts", one
// object per file, named "<expenseId>__<timestamp>-<safe name>". The expense id
// in the name is the link, so receipts need no database column. Pure module:
// shared by the /api/receipts route handler and the browser.

export const RECEIPTS_BUCKET = "receipts";

/** Largest file the server accepts (Vercel caps request bodies at 4.5 MB). */
export const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;

/** Most files one expense can carry. */
export const MAX_RECEIPTS_PER_EXPENSE = 6;

export const EXPENSE_ID_RE = /^expense-[a-z0-9-]{4,40}$/i;

const PATH_RE = /^(expense-[a-z0-9-]{4,40})__([A-Za-z0-9._-]{1,100})$/i;

/** A receipt as the browser sees it. */
export interface Receipt {
  /** Object name in the bucket. */
  path: string;
  expenseId: string;
  /** Original-ish file name for display. */
  name: string;
  /** MIME type sniffed on upload. */
  type: string;
  size: number;
  /** Short-lived link (signed URL, or a blob: URL in preview mode). */
  url: string;
}

/** Bucket object name for a new receipt. */
export function receiptPath(expenseId: string, fileName: string, ext: string): string {
  const base = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "receipt";
  return `${expenseId}__${Date.now()}-${base}.${ext}`;
}

/** Parse an object name; null when it isn't a receipt path. */
export function parseReceiptPath(path: string): { expenseId: string; name: string } | null {
  const m = PATH_RE.exec(path);
  if (!m) return null;
  return { expenseId: m[1], name: m[2].replace(/^\d{13}-/, "") };
}

/**
 * Identify a file by its first bytes (never trust the browser's MIME type).
 * Returns the stored type and extension, or null for anything that isn't a
 * PDF or a common photo format.
 */
export function sniffReceipt(bytes: Uint8Array): { type: string; ext: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes.length < 12) return null;
  if (ascii(0, 5) === "%PDF-") return { type: "application/pdf", ext: "pdf" };
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return { type: "image/png", ext: "png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { type: "image/webp", ext: "webp" };
  if (ascii(4, 8) === "ftyp" && /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(ascii(8, 12))) {
    return { type: "image/heic", ext: "heic" };
  }
  return null;
}
