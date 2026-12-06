"use client";

import { useState } from "react";
import { trip } from "@/lib/seed/trip-seed";
import type { Expense, Person } from "@/lib/types";

export const EXPENSE_CATEGORIES = [
  { key: "food", label: "Food" },
  { key: "gas", label: "Gas" },
  { key: "parking", label: "Parking" },
  { key: "tickets", label: "Tickets" },
  { key: "hotel", label: "Hotel" },
  { key: "rental", label: "Rental" },
  { key: "other", label: "Other" },
] as const;

/** Unique, validator-friendly id ("expense-<ms>-<4 chars>"). Called from event handlers only. */
export function newExpenseId(): string {
  return `expense-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface AddExpenseFormProps {
  people: Person[];
  me: string | null;
  today: string;
  onAdd: (expense: Expense) => Promise<void>;
  onCancel: () => void;
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

function shortDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/** Splitwise-style add: amount, what for, who paid, who shares it (equally), which day. */
export function AddExpenseForm({ people, me, today, onAdd, onCancel }: AddExpenseFormProps) {
  const tripDates = trip.days.map((d) => d.date);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("food");
  const [payerId, setPayerId] = useState(me ?? people[0]?.id ?? "");
  const [participantIds, setParticipantIds] = useState<string[]>(people.map((p) => p.id));
  const [date, setDate] = useState(today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericAmount = Number(amount.replace(/[^0-9.]/g, ""));
  const each = participantIds.length > 0 && numericAmount > 0 ? numericAmount / participantIds.length : 0;
  const valid =
    description.trim().length > 0 &&
    numericAmount > 0 &&
    Number.isFinite(numericAmount) &&
    payerId !== "" &&
    participantIds.length > 0;

  function toggle(id: string) {
    setParticipantIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      await onAdd({
        id: newExpenseId(),
        description: description.trim().slice(0, 120),
        amount: Math.round(numericAmount * 100) / 100,
        currency: "USD",
        date,
        payerId,
        participantIds,
        category,
      });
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
      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-ink-800">How much?</span>
        <span className="flex items-center gap-2 rounded-xl border-2 border-sand-300 bg-surface px-4 focus-within:border-ember-500">
          <span className="font-display text-3xl font-extrabold text-muted">$</span>
          <input
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            enterKeyHint="next"
            placeholder="0.00"
            aria-label="Amount in dollars"
            className="min-h-16 w-full bg-transparent font-display text-3xl font-extrabold text-ink-900 outline-none"
          />
        </span>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold text-ink-800">What for?</span>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tacos at Ocean Beach"
          maxLength={120}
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
        <legend className="mb-1 text-sm font-bold text-ink-800">Paid by</legend>
        <div className="flex flex-wrap gap-2">
          {people.map((p) => (
            <button key={p.id} type="button" aria-pressed={payerId === p.id} onClick={() => setPayerId(p.id)} className={chip(payerId === p.id)}>
              {p.id === me ? `${p.name} (me)` : p.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 flex w-full flex-wrap items-baseline justify-between gap-2 text-sm font-bold text-ink-800">
          <span>Split equally between</span>
          <span className="font-normal text-muted">
            {participantIds.length === people.length ? "Everyone" : `${participantIds.length} of ${people.length}`}
            {each > 0 ? ` · ${money(each)} each` : ""}
          </span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {people.map((p) => (
            <button key={p.id} type="button" aria-pressed={participantIds.includes(p.id)} onClick={() => toggle(p.id)} className={chip(participantIds.includes(p.id))}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex gap-3 text-sm font-bold">
          <button type="button" className="min-h-11 text-pacific-500 underline" onClick={() => setParticipantIds(people.map((p) => p.id))}>
            Everyone
          </button>
          <button type="button" className="min-h-11 text-pacific-500 underline" onClick={() => setParticipantIds([])}>
            Clear
          </button>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold text-ink-800">Day</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {[...new Set([...tripDates, today])].sort().map((iso) => (
            <button key={iso} type="button" aria-pressed={date === iso} onClick={() => setDate(iso)} className={`${chip(date === iso)} shrink-0`}>
              {shortDay(iso)}
            </button>
          ))}
        </div>
      </fieldset>

      {error ? <p className="text-sm font-bold text-rose-500" role="alert">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy || !valid} className="min-h-12 flex-1 rounded-xl bg-ember-500 px-5 text-base font-extrabold text-white disabled:opacity-50">
          {busy ? "Saving…" : numericAmount > 0 ? `Add ${money(numericAmount)}` : "Add expense"}
        </button>
        <button type="button" onClick={onCancel} className="min-h-12 rounded-xl px-5 text-base font-bold text-ink-800 ring-1 ring-sand-300">
          Cancel
        </button>
      </div>
    </form>
  );
}
