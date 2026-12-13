// Browser helpers for expense receipts. Live mode talks to /api/receipts (files
// in the private "receipts" bucket). Preview mode (no Supabase) keeps receipts
// in memory as blob: URLs so the whole flow still works locally.
import { supabaseAvailable } from "@/lib/supabase/client";
import { compressImage } from "@/lib/images/compress";
import { MAX_RECEIPT_BYTES, receiptPath, type Receipt } from "@/lib/money/receipt-paths";

const memory: Receipt[] = [];
const listeners = new Set<() => void>();

/** Tell every mounted list to reload (after an upload or delete). */
export function receiptsChanged() {
  listeners.forEach((l) => l());
}

export function onReceiptsChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function fetchReceipts(): Promise<{ available: boolean; receipts: Receipt[] }> {
  if (!supabaseAvailable) return { available: true, receipts: [...memory] };
  const res = await fetch("/api/receipts", { cache: "no-store" });
  const json = (await res.json()) as { available?: boolean; receipts?: Receipt[]; error?: string };
  if (!res.ok) throw new Error(json.error ?? `Couldn't load receipts (${res.status}).`);
  return { available: Boolean(json.available), receipts: json.receipts ?? [] };
}

/**
 * Shrink photos so receipt text stays readable but uploads are quick on a
 * phone. PDFs go up as they are.
 */
async function prepare(file: File): Promise<File> {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) return file;
  if (!file.type.startsWith("image/") || file.type === "image/heic" || file.type === "image/heif") return file;
  const { file: small } = await compressImage(file, { maxSizeMB: 1, maxWidthOrHeight: 2200, fileType: "image/webp" });
  return new File([small], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: small.type || "image/webp" });
}

export async function uploadReceipt(expenseId: string, original: File): Promise<Receipt> {
  const file = await prepare(original);
  if (file.size > MAX_RECEIPT_BYTES) throw new Error(`"${original.name}" is over 4 MB. Take a photo of it instead.`);
  if (!supabaseAvailable) {
    const receipt: Receipt = {
      path: receiptPath(expenseId, original.name, file.type === "application/pdf" ? "pdf" : "webp"),
      expenseId,
      name: original.name,
      type: file.type,
      size: file.size,
      url: URL.createObjectURL(file),
    };
    memory.push(receipt);
    receiptsChanged();
    return receipt;
  }
  const form = new FormData();
  form.append("expenseId", expenseId);
  form.append("file", file, file.name);
  const res = await fetch("/api/receipts", { method: "POST", body: form });
  const json = (await res.json().catch(() => ({}))) as { receipt?: Receipt; error?: string };
  if (!res.ok || !json.receipt) throw new Error(json.error ?? `Upload failed (${res.status}).`);
  receiptsChanged();
  return json.receipt;
}

export async function deleteReceipt(receipt: Receipt): Promise<void> {
  if (!supabaseAvailable) {
    const i = memory.findIndex((r) => r.path === receipt.path);
    if (i >= 0) {
      URL.revokeObjectURL(memory[i].url);
      memory.splice(i, 1);
    }
    receiptsChanged();
    return;
  }
  const res = await fetch(`/api/receipts?path=${encodeURIComponent(receipt.path)}`, { method: "DELETE" });
  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(json.error ?? `Couldn't remove it (${res.status}).`);
  }
  receiptsChanged();
}

/** Forget preview-mode receipts of a deleted expense. */
export function dropMemoryReceipts(expenseId: string) {
  if (supabaseAvailable) return;
  for (let i = memory.length - 1; i >= 0; i--) {
    if (memory[i].expenseId === expenseId) {
      URL.revokeObjectURL(memory[i].url);
      memory.splice(i, 1);
    }
  }
  receiptsChanged();
}
