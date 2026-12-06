"use client";

import { useCallback, useMemo, useState } from "react";
import { remove, upsert } from "@/lib/data/repository";
import { useEntityList } from "@/hooks/use-entity-list";
import { useMe } from "@/hooks/use-me";
import { usePacificNow } from "@/hooks/use-pacific-now";
import { computeBalances, settleUp } from "@/lib/money/split";
import { AddExpenseForm, EXPENSE_CATEGORIES, newExpenseId } from "@/components/expenses/AddExpenseForm";
import type { Expense, Person } from "@/lib/types";

function money(value: number): string {
  return `$${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function Avatar({ person, size = "md" }: { person?: Person; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "h-12 w-12 text-lg" : "h-9 w-9 text-sm";
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold text-white ${cls}`}
      style={{ backgroundColor: person?.avatarColor ?? "#56656a" }}
    >
      {(person?.name ?? "?").charAt(0).toUpperCase()}
    </span>
  );
}

const CATEGORY_ICON: Record<string, string> = {
  food: "M7 3v8a2 2 0 0 0 2 2v8M11 3v8M15 3c-1.5 2-2 4-2 6s1 3 2 3v9",
  gas: "M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3M7 8h4",
  parking: "M6 21V3h7a5 5 0 0 1 0 10H6",
  tickets: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7ZM14 5v12",
  hotel: "M3 20V8M3 14h18v6M21 14v-3a3 3 0 0 0-3-3h-7v6M7 11.5a1.5 1.5 0 1 0 0-.01",
  rental: "M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3 17v-5l2-5h14l2 5v5",
  settlement: "M4 12h14M13 7l5 5-5 5",
  other: "M12 8v8M8 12h8M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
};

function CategoryTile({ category }: { category: string }) {
  const settle = category === "settlement";
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${settle ? "bg-pacific-500/10 text-pacific-500" : "bg-sand-100 text-ember-600"}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={CATEGORY_ICON[category] ?? CATEGORY_ICON.other} />
      </svg>
    </span>
  );
}

function dayLabel(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

/**
 * Splitwise-style expenses. Anyone can add or delete (no unlock); each phone
 * picks "who am I" once so balances read "you owe / you're owed".
 */
export function ExpenseSplitter({ seedExpenses, seedPeople }: { seedExpenses: Expense[]; seedPeople: Person[] }) {
  const { items: expenses } = useEntityList("expenses", seedExpenses);
  const { items: people } = useEntityList("people", seedPeople);
  const [me, setMe] = useMe();
  const now = usePacificNow();
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const personOf = useCallback((id: string) => people.find((p) => p.id === id), [people]);
  const nameOf = useCallback((id: string) => (id === me ? "You" : personOf(id)?.name ?? "Someone"), [me, personOf]);

  const balances = useMemo(() => computeBalances(expenses, people.map((p) => p.id)), [expenses, people]);
  const transfers = useMemo(() => settleUp(balances), [balances]);
  const myBalance = balances.find((b) => b.personId === me);
  const myTransfers = transfers.filter((t) => t.fromId === me || t.toId === me);
  const total = expenses.filter((e) => e.category !== "settlement").reduce((sum, e) => sum + e.amount, 0);

  const byDay = useMemo(() => {
    const groups = new Map<string, Expense[]>();
    for (const e of [...expenses].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))) {
      groups.set(e.date, [...(groups.get(e.date) ?? []), e]);
    }
    return [...groups.entries()];
  }, [expenses]);

  const add = useCallback(async (expense: Expense) => {
    await upsert("expenses", expense);
    setAdding(false);
  }, []);

  async function recordPayment(fromId: string, toId: string, amount: number) {
    setError(null);
    try {
      await upsert("expenses", {
        id: newExpenseId(),
        description: `${personOf(fromId)?.name ?? "Someone"} paid ${personOf(toId)?.name ?? "someone"}`,
        amount: Math.round(amount * 100) / 100,
        currency: "USD",
        date: now?.date ?? new Date().toISOString().slice(0, 10),
        payerId: fromId,
        participantIds: [toId],
        category: "settlement",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the payment.");
    }
  }

  async function deleteExpense(expense: Expense) {
    if (!window.confirm(`Delete "${expense.description}" (${money(expense.amount)}) for everyone?`)) return;
    setError(null);
    try {
      await remove("expenses", expense.id);
      setOpenId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete.");
    }
  }

  // Step 1: who is holding this phone?
  if (!me || !personOf(me)) {
    return (
      <section className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-surface p-4">
        <h3 className="text-lg font-extrabold text-ink-900">Who are you?</h3>
        <p className="text-sm text-ink-800">Pick your name once on this phone. Then the page shows what you owe and what you&apos;re owed.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {people.map((p) => (
            <button key={p.id} type="button" onClick={() => setMe(p.id)} className="flex min-h-14 items-center gap-3 rounded-xl px-3 text-left font-bold text-ink-900 ring-1 ring-sand-300">
              <Avatar person={p} />
              {p.name}
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* My summary */}
      <section className="flex flex-col gap-4 rounded-xl border border-sand-200 bg-surface p-4">
        <div className="flex items-center gap-3">
          <Avatar person={personOf(me)} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">
              {personOf(me)?.name} ·{" "}
              <button type="button" onClick={() => setMe(null)} className="min-h-11 font-bold text-pacific-500 underline">
                not you?
              </button>
            </p>
            {myBalance && myBalance.net > 0.005 ? (
              <p className="font-display text-2xl font-extrabold text-ember-600">You&apos;re owed {money(myBalance.net)}</p>
            ) : myBalance && myBalance.net < -0.005 ? (
              <p className="font-display text-2xl font-extrabold text-rose-500">You owe {money(myBalance.net)}</p>
            ) : (
              <p className="font-display text-2xl font-extrabold text-ink-900">You&apos;re all settled</p>
            )}
          </div>
        </div>
        {myTransfers.length > 0 ? (
          <ul className="flex flex-col divide-y divide-sand-200 border-t border-sand-200">
            {myTransfers.map((t) => {
              const iPay = t.fromId === me;
              const other = iPay ? t.toId : t.fromId;
              return (
                <li key={`${t.fromId}-${t.toId}`} className="flex flex-wrap items-center gap-3 py-3">
                  <Avatar person={personOf(other)} />
                  <span className="min-w-0 flex-1 text-base text-ink-900">
                    {iPay ? (
                      <>You owe <b>{personOf(other)?.name}</b> <b className="text-rose-500">{money(t.amount)}</b></>
                    ) : (
                      <><b>{personOf(other)?.name}</b> owes you <b className="text-ember-600">{money(t.amount)}</b></>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => void recordPayment(t.fromId, t.toId, t.amount)}
                    className="min-h-11 rounded-lg px-3 text-sm font-bold text-pacific-500 ring-1 ring-pacific-500/40"
                  >
                    {iPay ? "I paid this" : "Mark as paid"}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      {/* Add */}
      {adding ? (
        <section className="rounded-xl border-2 border-ember-500 bg-surface p-4">
          <AddExpenseForm people={people} me={me} today={now?.date ?? new Date().toISOString().slice(0, 10)} onAdd={add} onCancel={() => setAdding(false)} />
        </section>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-ember-500 text-lg font-extrabold text-white">
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add an expense
        </button>
      )}

      {error ? <p role="alert" className="text-sm font-bold text-rose-500">{error}</p> : null}

      {/* Everyone */}
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-extrabold text-ink-900">Group balances</h3>
          <span className="text-sm text-muted">Trip spend {money(total)}</span>
        </div>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {balances.map((b) => (
            <li key={b.personId} className="flex min-h-14 items-center gap-3 rounded-xl bg-surface px-3 ring-1 ring-sand-200">
              <Avatar person={personOf(b.personId)} />
              <span className="min-w-0 flex-1 font-bold text-ink-900">{personOf(b.personId)?.name}</span>
              {b.net > 0.005 ? (
                <span className="text-sm font-bold text-ember-600">gets back {money(b.net)}</span>
              ) : b.net < -0.005 ? (
                <span className="text-sm font-bold text-rose-500">owes {money(b.net)}</span>
              ) : (
                <span className="text-sm text-muted">settled</span>
              )}
            </li>
          ))}
        </ul>
        {transfers.length > 0 ? (
          <details className="rounded-xl bg-surface ring-1 ring-sand-200">
            <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-bold text-ink-800">
              Simplest way to settle everyone ({transfers.length} {transfers.length === 1 ? "payment" : "payments"})
            </summary>
            <ul className="flex flex-col gap-2 border-t border-sand-200 p-4 text-sm">
              {transfers.map((t) => (
                <li key={`${t.fromId}-${t.toId}`} className="flex flex-wrap items-center gap-2">
                  <b>{personOf(t.fromId)?.name}</b> pays <b>{personOf(t.toId)?.name}</b>
                  <span className="ml-auto font-bold text-ink-900">{money(t.amount)}</span>
                  <button type="button" onClick={() => void recordPayment(t.fromId, t.toId, t.amount)} className="min-h-11 px-2 font-bold text-pacific-500 underline">
                    Paid
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      {/* History */}
      <section className="flex flex-col gap-3">
        <h3 className="text-lg font-extrabold text-ink-900">All expenses</h3>
        {byDay.length === 0 ? (
          <p className="rounded-xl bg-surface p-4 text-base text-ink-800 ring-1 ring-sand-200">
            Nothing yet. First coffee stop? Tap <b>Add an expense</b>.
          </p>
        ) : (
          byDay.map(([date, list]) => (
            <div key={date} className="flex flex-col gap-2">
              <h4 className="text-sm font-bold text-muted">{dayLabel(date)}</h4>
              <ul className="flex flex-col divide-y divide-sand-200 overflow-hidden rounded-xl bg-surface ring-1 ring-sand-200">
                {list.map((e) => {
                  const share = e.participantIds.length > 0 ? e.amount / e.participantIds.length : 0;
                  const inIt = e.participantIds.includes(me);
                  const paidIt = e.payerId === me;
                  const mine = paidIt ? e.amount - (inIt ? share : 0) : inIt ? -share : 0;
                  const open = openId === e.id;
                  const settle = e.category === "settlement";
                  return (
                    <li key={e.id}>
                      <button type="button" onClick={() => setOpenId(open ? null : e.id)} aria-expanded={open} className="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left">
                        <CategoryTile category={e.category} />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate font-bold text-ink-900">{e.description}</span>
                          <span className="text-sm text-muted">
                            {settle ? "Payment" : `${nameOf(e.payerId)} paid ${money(e.amount)}`}
                          </span>
                        </span>
                        <span className="shrink-0 text-right text-sm">
                          {settle ? (
                            <span className="font-bold text-pacific-500">{money(e.amount)}</span>
                          ) : mine > 0.005 ? (
                            <><span className="block text-muted">you lent</span><b className="text-ember-600">{money(mine)}</b></>
                          ) : mine < -0.005 ? (
                            <><span className="block text-muted">you owe</span><b className="text-rose-500">{money(mine)}</b></>
                          ) : (
                            <span className="text-muted">not involved</span>
                          )}
                        </span>
                      </button>
                      {open ? (
                        <div className="flex flex-col gap-3 bg-sand-50 px-4 py-3 text-sm text-ink-800">
                          {!settle ? (
                            <p>
                              Split equally, {money(share)} each:{" "}
                              {e.participantIds.map((id) => personOf(id)?.name ?? "?").join(", ")}.
                            </p>
                          ) : null}
                          <p className="text-muted">{EXPENSE_CATEGORIES.find((c) => c.key === e.category)?.label ?? (settle ? "Settle-up payment" : e.category)}</p>
                          <button type="button" onClick={() => void deleteExpense(e)} className="min-h-11 w-fit rounded-lg px-3 font-bold text-rose-500 ring-1 ring-rose-400">
                            Delete
                          </button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
