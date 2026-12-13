"use client";

import { useRef, useState } from "react";
import { round2 } from "@/lib/money/split";
import { newExpenseId } from "@/components/expenses/AddExpenseForm";
import type { Expense, Person } from "@/lib/types";

/** How the money moved; added to the description ("Surya paid Harshith · Zelle"). */
const METHODS = ["Zelle", "Venmo", "Cash", "Other"] as const;
const MAX_FILES = 2;

export interface PaymentDraft {
  fromId: string;
  toId: string;
  /** Suggested amount (what's owed); editable. */
  amount?: number;
}

interface PaymentFormProps {
  people: Person[];
  today: string;
  /** Who pays whom, and the suggested amount. */
  draft: PaymentDraft;
  /** An existing payment being edited (same id kept). */
  initial?: Expense;
  /** What `from` currently owes `to` (shown as a hint), or 0. */
  owedNow: (fromId: string, toId: string) => number;
  receiptsAvailable?: boolean;
  onSave: (payment: Expense, files: File[]) => Promise<void>;
  onCancel: () => void;
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** "Surya paid Harshith · Zelle" -> "Zelle" */
function methodOf(description: string): string | null {
  const m = description.match(/ · (Zelle|Venmo|Cash|Other)$/);
  return m ? m[1] : null;
}

/**
 * Record (or edit) a settle-up payment: who paid whom, how much (all or part
 * of what's owed), how, and an optional screenshot as proof. Saved as an
 * expense with category "settlement": payer = who paid, sharer = who got it.
 */
export function PaymentForm({ people, today, draft, initial, owedNow, receiptsAvailable = true, onSave, onCancel }: PaymentFormProps) {
  const [fromId, setFromId] = useState(initial?.payerId ?? draft.fromId);
  const [toId, setToId] = useState(initial?.participantIds[0] ?? draft.toId);
  const [amount, setAmount] = useState(initial ? String(initial.amount) : draft.amount ? draft.amount.toFixed(2) : "");
  const [method, setMethod] = useState<string | null>(initial ? methodOf(initial.description) : null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "Someone";
  const value = round2(num(amount));
  // When editing, this payment is already counted in the balances: add it back.
  const owed = round2(owedNow(fromId, toId) + (initial && initial.payerId === fromId && initial.participantIds[0] === toId ? initial.amount : 0));
  const valid = fromId !== "" && toId !== "" && fromId !== toId && value > 0 && value <= 50000;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      await onSave(
        {
          id: initial?.id ?? newExpenseId(),
          description: `${nameOf(fromId)} paid ${nameOf(toId)}${method ? ` · ${method}` : ""}`,
          amount: value,
          currency: "USD",
          date: initial?.date ?? today,
          payerId: fromId,
          participantIds: [toId],
          category: "settlement",
          split: null,
        },
        files,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const chip = (on: boolean) =>
    `min-h-11 rounded-lg px-3 text-sm font-bold ${on ? "bg-ember-500 text-white" : "bg-surface text-ink-800 ring-1 ring-sand-300"}`;

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <h3 className="font-display text-lg font-extrabold text-ink-900">{initial ? "Edit payment" : "Record a payment"}</h3>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">Who paid</legend>
        <div className="flex flex-wrap gap-2">
          {people.map((p) => (
            <button key={p.id} type="button" aria-pressed={fromId === p.id} onClick={() => { setFromId(p.id); if (toId === p.id) setToId(""); }} className={chip(fromId === p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">Paid to</legend>
        <div className="flex flex-wrap gap-2">
          {people.filter((p) => p.id !== fromId).map((p) => (
            <button key={p.id} type="button" aria-pressed={toId === p.id} onClick={() => setToId(p.id)} className={chip(toId === p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-ink-800">How much?</span>
        <span className="flex items-center gap-2 rounded-xl border-2 border-sand-300 bg-surface px-4 focus-within:border-ember-500">
          <span className="font-display text-3xl font-extrabold text-muted">$</span>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            placeholder="0.00"
            aria-label="Payment amount in dollars"
            className="min-h-16 w-full bg-transparent font-display text-3xl font-extrabold text-ink-900 outline-none focus-visible:outline-none"
          />
        </span>
      </label>
      {fromId && toId && fromId !== toId ? (
        <div className="-mt-3 flex flex-wrap items-center gap-x-3 text-sm">
          {owed > 0.005 ? (
            <>
              <span className="text-muted">
                {nameOf(fromId)} owes {nameOf(toId)} {money(owed)}
                {value > 0 && value < owed - 0.005 ? ` · ${money(owed - value)} still left after this` : ""}
              </span>
              {Math.abs(value - owed) > 0.005 ? (
                <button type="button" onClick={() => setAmount(owed.toFixed(2))} className="min-h-11 font-bold text-pacific-500 underline">
                  Pay all {money(owed)}
                </button>
              ) : null}
            </>
          ) : (
            <span className="text-muted">{nameOf(fromId)} doesn&apos;t owe {nameOf(toId)} anything right now.</span>
          )}
          {value > owed + 0.005 && owed > 0.005 ? (
            <span className="w-full font-bold text-rose-500">That&apos;s {money(value - owed)} more than owed; {nameOf(toId)} will owe it back.</span>
          ) : null}
        </div>
      ) : null}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">How <span className="font-normal text-muted">(optional)</span></legend>
        <div className="flex flex-wrap gap-2">
          {METHODS.map((m) => (
            <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(method === m ? null : m)} className={chip(method === m)}>
              {m}
            </button>
          ))}
        </div>
      </fieldset>

      {receiptsAvailable ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-bold text-ink-800">
            Proof <span className="font-normal text-muted">(optional · screenshot or PDF)</span>
          </legend>
          {files.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex min-h-11 items-center gap-3 rounded-lg bg-surface px-3 ring-1 ring-sand-200">
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{f.name}</span>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                    className="min-h-11 px-2 text-sm font-bold text-rose-500 underline"
                    aria-label={`Remove ${f.name}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {files.length < MAX_FILES ? (
            <label className="flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-sand-300 bg-surface px-4 text-sm font-bold text-pacific-500 focus-within:border-pacific-500">
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" />
              </svg>
              {files.length > 0 ? "Attach another" : "Attach a screenshot"}
              <input
                ref={fileInput}
                type="file"
                accept="image/*,application/pdf"
                multiple
                onChange={(e) => {
                  const list = e.target.files;
                  if (list) setFiles((prev) => [...prev, ...Array.from(list)].slice(0, MAX_FILES));
                  if (fileInput.current) fileInput.current.value = "";
                }}
                className="sr-only"
              />
            </label>
          ) : null}
          <p className="text-sm text-muted">Anyone with the site link can open it. Hide account numbers first.</p>
        </fieldset>
      ) : null}

      {error ? <p className="text-sm font-bold text-rose-500" role="alert">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy || !valid} className="min-h-12 flex-1 whitespace-nowrap rounded-xl bg-ember-500 px-4 text-base font-extrabold text-white disabled:opacity-50">
          {busy ? (files.length > 0 ? "Saving and uploading…" : "Saving…") : initial ? "Save changes" : value > 0 ? `Record ${money(value)}` : "Record payment"}
        </button>
        <button type="button" onClick={onCancel} className="min-h-12 rounded-xl px-5 text-base font-bold text-ink-800 ring-1 ring-sand-300">
          Cancel
        </button>
      </div>
    </form>
  );
}
