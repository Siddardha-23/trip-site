"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { subscribe } from "@/lib/data/repository";
import { fetchReceipts, onReceiptsChanged } from "@/lib/money/receipts";
import type { Receipt } from "@/lib/money/receipt-paths";

interface UseReceiptsResult {
  /** Receipts grouped by expense id. */
  byExpense: Map<string, Receipt[]>;
  /** False when the server can't store receipts (no live database). */
  available: boolean;
  error: string | null;
  refresh: () => void;
}

/**
 * All receipts, reloaded after any upload/delete on this phone and whenever
 * the expenses table changes (someone else added or removed an expense).
 */
export function useReceipts(): UseReceiptsResult {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [available, setAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    void fetchReceipts()
      .then((r) => {
        setReceipts(r.receipts);
        setAvailable(r.available);
        setError(null);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Couldn't load receipts."));
  }, []);

  useEffect(() => {
    refresh();
    const offLocal = onReceiptsChanged(refresh);
    const offRemote = subscribe("expenses", refresh);
    return () => {
      offLocal();
      offRemote();
    };
  }, [refresh]);

  const byExpense = useMemo(() => {
    const map = new Map<string, Receipt[]>();
    for (const r of receipts) map.set(r.expenseId, [...(map.get(r.expenseId) ?? []), r]);
    return map;
  }, [receipts]);

  return { byExpense, available, error, refresh };
}
