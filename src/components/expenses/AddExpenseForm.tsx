"use client";

import { useMemo, useRef, useState } from "react";
import { trip } from "@/lib/seed/trip-seed";
import { round2, sharesOf, splitProblem, type SplitMode } from "@/lib/money/split";
import { afterCashback, cashbackAmount, cashbackProblem, parseCashback, withCashback, type Cashback } from "@/lib/money/cashback";
import type { Expense, ExpenseSplit, Person } from "@/lib/types";

export const EXPENSE_CATEGORIES = [
  { key: "food", label: "Food" },
  { key: "gas", label: "Gas" },
  { key: "parking", label: "Parking" },
  { key: "tickets", label: "Tickets" },
  { key: "hotel", label: "Hotel" },
  { key: "rental", label: "Rental" },
  { key: "other", label: "Other" },
] as const;

const SPLIT_MODES: { key: SplitMode; label: string; hint: string }[] = [
  { key: "equal", label: "Equally", hint: "Same amount each" },
  { key: "exact", label: "Exact $", hint: "Type each person's amount" },
  { key: "shares", label: "Shares", hint: "e.g. 2 for someone who had two" },
  { key: "percent", label: "%", hint: "Percentages that add up to 100" },
];

/** Most receipts you can attach in one go. */
const MAX_FILES = 4;

/** Unique, validator-friendly id ("expense-<ms>-<4 chars>"). Called from event handlers only. */
export function newExpenseId(): string {
  return `expense-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface AddExpenseFormProps {
  people: Person[];
  me: string | null;
  today: string;
  /** Editing an existing expense (same id is kept). */
  initial?: Expense;
  /** Save the expense; new receipt files are uploaded by the caller afterwards. */
  onSave: (expense: Expense, files: File[]) => Promise<void>;
  onCancel: () => void;
  /** False when receipts can't be stored (shown as a note, files hidden). */
  receiptsAvailable?: boolean;
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

function shortDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function kb(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const num = (s: string | undefined) => {
  const n = Number((s ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/**
 * Splitwise-style add/edit: amount, what for, who paid, how it's shared
 * (equally between chosen people, exact amounts, shares or percentages),
 * which day, and optional receipt photos/PDFs.
 */
export function AddExpenseForm({ people, me, today, initial, onSave, onCancel, receiptsAvailable = true }: AddExpenseFormProps) {
  const tripDates = trip.days.map((d) => d.date);
  const everyone = people.map((p) => p.id);
  const initialMode: SplitMode = initial?.split?.mode ?? "equal";
  const parts = initial?.split?.parts ?? {};

  // An expense saved with cashback keeps the card price in its description.
  const saved = parseCashback(initial?.description ?? "");
  const [amount, setAmount] = useState(initial ? String(saved.cashback?.original ?? initial.amount) : "");
  const [description, setDescription] = useState(saved.text);
  const [cbOn, setCbOn] = useState(saved.cashback !== null);
  const [cbKind, setCbKind] = useState<Cashback["kind"]>(saved.cashback?.kind ?? "percent");
  const [cbValue, setCbValue] = useState(saved.cashback ? String(saved.cashback.value) : "10");
  const [category, setCategory] = useState<string>(initial?.category ?? "food");
  // No default payer unless this phone picked "Which one is you?": a guess
  // would quietly book the expense to whoever is first in the list.
  const [payerId, setPayerId] = useState(initial?.payerId ?? me ?? "");
  // "Not paid yet" (booked, nobody has paid) is saved as a blank payer; it
  // must be picked on purpose, so a new expense can't skip "Paid by".
  const [unpaid, setUnpaid] = useState(initial !== undefined && initial.payerId === "");
  const [mode, setMode] = useState<SplitMode>(initialMode);
  const [selected, setSelected] = useState<string[]>(initial && initialMode === "equal" ? initial.participantIds : everyone);
  const [exact, setExact] = useState<Record<string, string>>(
    initialMode === "exact" ? Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, String(v)])) : {},
  );
  const [shares, setShares] = useState<Record<string, number>>(
    initialMode === "shares" ? { ...parts } : Object.fromEntries(everyone.map((id) => [id, 1])),
  );
  const [percent, setPercent] = useState<Record<string, string>>(
    initialMode === "percent" ? Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, String(v)])) : {},
  );
  const [date, setDate] = useState(initial?.date ?? today);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  // "How much?" is the price charged; with cashback on, the group splits what's left.
  const price = num(amount);
  const cashback: Cashback | null = cbOn ? { kind: cbKind, value: num(cbValue), original: price } : null;
  const cashbackIssue = cashback ? cashbackProblem(cashback) : null;
  const numericAmount = cashback && !cashbackIssue ? afterCashback(cashback) : price;

  // The split as it would be saved, plus who is in it.
  const draft = useMemo((): { split: ExpenseSplit | null; participantIds: string[] } => {
    if (mode === "equal") return { split: null, participantIds: everyone.filter((id) => selected.includes(id)) };
    const raw: Record<string, number> =
      mode === "exact"
        ? Object.fromEntries(everyone.map((id) => [id, round2(num(exact[id]))]))
        : mode === "percent"
          ? Object.fromEntries(everyone.map((id) => [id, num(percent[id])]))
          : Object.fromEntries(everyone.map((id) => [id, Math.max(0, shares[id] ?? 0)]));
    const kept = Object.fromEntries(Object.entries(raw).filter(([, v]) => v > 0));
    return { split: { mode, parts: kept }, participantIds: everyone.filter((id) => kept[id] > 0) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selected, exact, percent, shares, people]);

  const splitIssue = numericAmount > 0 ? splitProblem(numericAmount, draft.participantIds, draft.split) : null;
  const preview = numericAmount > 0 && !splitIssue ? sharesOf({ amount: numericAmount, participantIds: draft.participantIds, split: draft.split }) : null;

  const assigned =
    mode === "exact"
      ? round2(everyone.reduce((s, id) => s + round2(num(exact[id])), 0))
      : mode === "percent"
        ? round2(everyone.reduce((s, id) => s + num(percent[id]), 0))
        : 0;

  const valid =
    description.trim().length > 0 &&
    numericAmount > 0 &&
    numericAmount <= 50000 &&
    (payerId !== "" || unpaid) &&
    draft.participantIds.length > 0 &&
    !splitIssue &&
    !cashbackIssue;

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  function pickMode(next: SplitMode) {
    // Carry the people already chosen into the new mode.
    if (next === "shares" && mode === "equal") setShares(Object.fromEntries(everyone.map((id) => [id, selected.includes(id) ? 1 : 0])));
    if (next === "equal" && mode !== "equal" && draft.participantIds.length > 0) setSelected(draft.participantIds);
    if (next === "exact" && mode === "equal" && numericAmount > 0 && selected.length > 0 && Object.keys(exact).length === 0) {
      const even = sharesOf({ amount: numericAmount, participantIds: everyone.filter((id) => selected.includes(id)), split: null });
      setExact(Object.fromEntries([...even].map(([id, v]) => [id, v.toFixed(2)])));
    }
    if (next === "percent" && Object.keys(percent).length === 0) {
      const ids = mode === "equal" ? everyone.filter((id) => selected.includes(id)) : draft.participantIds;
      if (ids.length > 0) {
        const even = sharesOf({ amount: 100, participantIds: ids, split: null });
        setPercent(Object.fromEntries([...even].map(([id, v]) => [id, String(v)])));
      }
    }
    setMode(next);
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)].slice(0, MAX_FILES));
    if (fileInput.current) fileInput.current.value = "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      await onSave(
        {
          id: initial?.id ?? newExpenseId(),
          description: withCashback(description, cashback),
          amount: round2(numericAmount),
          currency: "USD",
          date,
          payerId,
          participantIds: draft.participantIds,
          category,
          split: draft.split,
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
  const nameOf = (p: Person) => (p.id === me ? `${p.name} (me)` : p.name);
  const inputCls =
    "min-h-11 w-24 rounded-lg border-2 border-sand-300 bg-surface px-2 text-right font-bold text-ink-900 outline-none focus:border-ember-500";

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <h3 className="font-display text-lg font-extrabold text-ink-900">{initial ? "Edit expense" : "Add an expense"}</h3>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-ink-800">{cbOn ? "Price charged on the card" : "How much?"}</span>
        <span className="flex items-center gap-2 rounded-xl border-2 border-sand-300 bg-surface px-4 focus-within:border-ember-500">
          <span className="font-display text-3xl font-extrabold text-muted">$</span>
          <input
            autoFocus={!initial}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            enterKeyHint="next"
            placeholder="0.00"
            aria-label="Amount in dollars"
            className="min-h-16 w-full bg-transparent font-display text-3xl font-extrabold text-ink-900 outline-none focus-visible:outline-none"
          />
        </span>
      </label>

      <div className="-mt-3 flex flex-col gap-2">
        <button type="button" aria-expanded={cbOn} onClick={() => setCbOn((on) => !on)} className="min-h-11 w-fit text-sm font-bold text-pacific-500 underline">
          {cbOn ? "Remove cashback" : "Card cashback or discount?"}
        </button>
        {cbOn ? (
          <div className="flex flex-col gap-3 rounded-xl bg-sand-50 p-3 ring-1 ring-sand-200">
            <div className="flex flex-wrap items-center gap-2">
              {[5, 10].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  aria-pressed={cbKind === "percent" && num(cbValue) === pct}
                  onClick={() => {
                    setCbKind("percent");
                    setCbValue(String(pct));
                  }}
                  className={chip(cbKind === "percent" && num(cbValue) === pct)}
                >
                  {pct}%
                </button>
              ))}
              <label className="flex items-center gap-1">
                <span className="sr-only">{cbKind === "percent" ? "Cashback percent" : "Cashback in dollars"}</span>
                {cbKind === "dollars" ? <span className="text-muted">$</span> : null}
                <input
                  value={cbValue}
                  onChange={(e) => setCbValue(e.target.value)}
                  inputMode="decimal"
                  placeholder="0"
                  className={inputCls}
                />
                {cbKind === "percent" ? <span className="text-muted">%</span> : null}
              </label>
              <div role="group" aria-label="Cashback as" className="ml-auto flex gap-1 rounded-lg bg-sand-100 p-1">
                {(["percent", "dollars"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={cbKind === k}
                    onClick={() => setCbKind(k)}
                    className={`min-h-11 min-w-11 rounded-md px-2 text-sm font-bold ${cbKind === k ? "bg-surface text-ink-900 ring-1 ring-sand-300" : "text-ink-800"}`}
                  >
                    {k === "percent" ? "%" : "$"}
                  </button>
                ))}
              </div>
            </div>
            {cashbackIssue ? (
              <p className="text-sm font-bold text-rose-500">{cashbackIssue}</p>
            ) : cashback ? (
              <p className="text-sm font-bold text-ink-900">
                {money(price)} − {money(cashbackAmount(cashback))} {cashback.kind === "percent" ? `(${cashback.value}% cashback)` : "off"} = <span className="text-ember-600">{money(numericAmount)} to split</span>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-ink-800">What for?</span>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tacos at Ocean Beach"
          maxLength={80}
          enterKeyHint="done"
          className="min-h-12 rounded-xl border-2 border-sand-300 bg-surface px-4 text-ink-900 outline-none focus:border-ember-500"
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">Category</legend>
        <div className="flex flex-wrap gap-2">
          {EXPENSE_CATEGORIES.map((c) => (
            <button key={c.key} type="button" aria-pressed={category === c.key} onClick={() => setCategory(c.key)} className={chip(category === c.key)}>
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">Paid by{payerId === "" && !unpaid ? <span className="font-normal text-rose-500"> · pick who paid</span> : null}</legend>
        <div className="flex flex-wrap gap-2">
          {people.map((p) => (
            <button key={p.id} type="button" aria-pressed={payerId === p.id} onClick={() => { setPayerId(p.id); setUnpaid(false); }} className={chip(payerId === p.id)}>
              {nameOf(p)}
            </button>
          ))}
          <button type="button" aria-pressed={unpaid} onClick={() => { setPayerId(""); setUnpaid(true); }} className={chip(unpaid)}>
            Not paid yet
          </button>
        </div>
        {unpaid ? <p className="text-sm text-muted">Booked but nobody has paid. It stays out of who owes whom until you pick who paid.</p> : null}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-bold text-ink-800">Split</legend>
        <div role="group" aria-label="How to split" className="grid grid-cols-4 gap-1 rounded-xl bg-sand-100 p-1">
          {SPLIT_MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={mode === m.key}
              onClick={() => pickMode(m.key)}
              className={`min-h-11 rounded-lg px-2 text-sm font-bold ${mode === m.key ? "bg-surface text-ink-900 shadow-sm ring-1 ring-sand-300" : "text-ink-800"}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">{SPLIT_MODES.find((m) => m.key === mode)?.hint}</p>

        {mode === "equal" ? (
          <>
            <div className="flex flex-wrap gap-2">
              {people.map((p) => (
                <button key={p.id} type="button" aria-pressed={selected.includes(p.id)} onClick={() => toggle(p.id)} className={chip(selected.includes(p.id))}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 text-sm font-bold">
              <button type="button" className="min-h-11 text-pacific-500 underline" onClick={() => setSelected(everyone)}>
                Everyone
              </button>
              <button type="button" className="min-h-11 text-pacific-500 underline" onClick={() => setSelected([])}>
                Clear
              </button>
              <span className="ml-auto font-normal text-muted">
                {selected.length === people.length ? "Everyone" : `${selected.length} of ${people.length}`}
                {preview && selected.length > 0 ? ` · about ${money(numericAmount / selected.length)} each` : ""}
              </span>
            </div>
          </>
        ) : (
          <ul className="flex flex-col divide-y divide-sand-200 rounded-xl bg-surface ring-1 ring-sand-200">
            {people.map((p) => {
              const owed = preview?.get(p.id);
              return (
                <li key={p.id} className="flex min-h-14 items-center gap-3 px-3 py-1">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-ink-900">{p.name}</span>
                    {mode !== "exact" && owed ? <span className="block text-sm text-muted">{money(owed)}</span> : null}
                  </span>
                  {mode === "exact" ? (
                    <label className="flex items-center gap-1">
                      <span className="text-muted">$</span>
                      <input
                        value={exact[p.id] ?? ""}
                        onChange={(e) => setExact((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        inputMode="decimal"
                        placeholder="0.00"
                        aria-label={`${p.name}'s amount`}
                        className={inputCls}
                      />
                    </label>
                  ) : mode === "percent" ? (
                    <label className="flex items-center gap-1">
                      <input
                        value={percent[p.id] ?? ""}
                        onChange={(e) => setPercent((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        inputMode="decimal"
                        placeholder="0"
                        aria-label={`${p.name}'s percent`}
                        className={inputCls}
                      />
                      <span className="text-muted">%</span>
                    </label>
                  ) : (
                    <span className="flex items-center gap-1" role="group" aria-label={`${p.name}'s shares`}>
                      <button
                        type="button"
                        aria-label={`One less share for ${p.name}`}
                        onClick={() => setShares((prev) => ({ ...prev, [p.id]: Math.max(0, (prev[p.id] ?? 0) - 1) }))}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-xl font-extrabold text-ink-900 ring-1 ring-sand-300"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-display text-lg font-extrabold text-ink-900" aria-live="polite">
                        {shares[p.id] ?? 0}
                      </span>
                      <button
                        type="button"
                        aria-label={`One more share for ${p.name}`}
                        onClick={() => setShares((prev) => ({ ...prev, [p.id]: Math.min(20, (prev[p.id] ?? 0) + 1) }))}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-xl font-extrabold text-ink-900 ring-1 ring-sand-300"
                      >
                        +
                      </button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {mode === "exact" && numericAmount > 0 ? (
          <p className={`text-sm font-bold ${Math.abs(assigned - numericAmount) < 0.01 ? "text-ember-600" : "text-rose-500"}`}>
            {Math.abs(assigned - numericAmount) < 0.01
              ? `Adds up to ${money(numericAmount)}`
              : assigned < numericAmount
                ? `${money(numericAmount - assigned)} left to assign`
                : `${money(assigned - numericAmount)} too much`}
          </p>
        ) : null}
        {mode === "percent" ? (
          <p className={`text-sm font-bold ${Math.abs(assigned - 100) <= 0.01 ? "text-ember-600" : "text-rose-500"}`}>
            {Math.abs(assigned - 100) <= 0.01 ? "Adds up to 100%" : assigned < 100 ? `${round2(100 - assigned)}% left` : `${round2(assigned - 100)}% too much`}
          </p>
        ) : null}
        {mode === "shares" && splitIssue ? <p className="text-sm font-bold text-rose-500">{splitIssue}</p> : null}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">Day</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {[...new Set([...tripDates, today, date])].sort().map((iso) => (
            <button key={iso} type="button" aria-pressed={date === iso} onClick={() => setDate(iso)} className={`${chip(date === iso)} shrink-0`}>
              {shortDay(iso)}
            </button>
          ))}
        </div>
      </fieldset>

      {receiptsAvailable ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-bold text-ink-800">
            Receipt <span className="font-normal text-muted">(optional · photo or PDF)</span>
          </legend>
          {files.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex min-h-11 items-center gap-3 rounded-lg bg-surface px-3 ring-1 ring-sand-200">
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{f.name}</span>
                  <span className="text-sm text-muted">{kb(f.size)}</span>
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
            <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-sand-300 bg-surface px-4 text-sm font-bold text-pacific-500 focus-within:border-pacific-500">
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" />
              </svg>
              {files.length > 0 ? "Attach another" : "Attach a receipt"}
              <input
                ref={fileInput}
                type="file"
                accept="image/*,application/pdf"
                multiple
                onChange={(e) => addFiles(e.target.files)}
                className="sr-only"
              />
            </label>
          ) : null}
          <p className="text-sm text-muted">Anyone with the site link can open it. Cover card numbers first.</p>
        </fieldset>
      ) : null}

      {error ? <p className="text-sm font-bold text-rose-500" role="alert">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy || !valid} className="min-h-12 flex-1 whitespace-nowrap rounded-xl bg-ember-500 px-4 text-base font-extrabold text-white disabled:opacity-50">
          {busy ? (files.length > 0 ? "Saving and uploading…" : "Saving…") : initial ? "Save changes" : numericAmount > 0 ? `Add ${money(numericAmount)}` : "Add expense"}
        </button>
        <button type="button" onClick={onCancel} className="min-h-12 rounded-xl px-5 text-base font-bold text-ink-800 ring-1 ring-sand-300">
          Cancel
        </button>
      </div>
    </form>
  );
}
