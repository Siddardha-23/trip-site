"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { remove, upsert } from "@/lib/data/repository";
import { useEntityList } from "@/hooks/use-entity-list";
import { useMe } from "@/hooks/use-me";
import { usePacificNow } from "@/hooks/use-pacific-now";
import { useReceipts } from "@/hooks/use-receipts";
import { computeBalances, isUnpaid, pairwiseDebts, settleUp, sharesOf } from "@/lib/money/split";
import { deleteReceipt, dropMemoryReceipts, uploadReceipt } from "@/lib/money/receipts";
import { cashbackAmount, parseCashback } from "@/lib/money/cashback";
import { AddExpenseForm, EXPENSE_CATEGORIES } from "@/components/expenses/AddExpenseForm";
import { PaymentForm, type PaymentDraft } from "@/components/expenses/PaymentForm";
import type { Receipt } from "@/lib/money/receipt-paths";
import type { Expense, Person } from "@/lib/types";

/** Bring the add/edit form (section#add-expense) into view after it opens. */
function scrollToForm() {
  requestAnimationFrame(() => document.getElementById("add-expense")?.scrollIntoView({ block: "start", behavior: "smooth" }));
}

/** Fallback date before the Pacific clock is known (server render). */
const FIRST_TRIP_DAY = "2026-12-26";

function money(value: number): string {
  return `$${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function Avatar({ person, size = "md" }: { person?: Person; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "h-12 w-12 text-lg" : "h-9 w-9 text-sm";
  return (
    <span
      aria-hidden
      title={person?.name}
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

const CLIP = "m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8";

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

const SPLIT_LABEL: Record<string, string> = {
  exact: "Split by exact amounts",
  shares: "Split by shares",
  percent: "Split by percentages",
};

/** Thumbnails/links for an expense's receipts, with remove and attach. */
function ReceiptStrip({ expenseId, receipts, canAttach }: { expenseId: string; receipts: Receipt[]; canAttach: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement | null>(null);

  async function attach(list: FileList | null) {
    if (!list || list.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of Array.from(list)) await uploadReceipt(expenseId, file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function drop(r: Receipt) {
    if (!window.confirm(`Remove the receipt "${r.name}"?`)) return;
    setError(null);
    try {
      await deleteReceipt(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't remove it.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="font-bold text-ink-900">Receipts</p>
      {receipts.length > 0 ? (
        <ul className="flex flex-wrap gap-3">
          {receipts.map((r) => (
            <li key={r.path} className="flex w-28 flex-col gap-1">
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-lg bg-surface ring-1 ring-sand-300"
                aria-label={`Open ${r.name}`}
              >
                {r.type.startsWith("image/") && r.type !== "image/heic" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived URLs; next/image can't optimise them
                  <img src={r.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="flex flex-col items-center gap-1 text-pacific-500">
                    <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5ZM14 3v5h5M9 13h6M9 17h6" />
                    </svg>
                    <span className="text-sm font-bold">{r.type === "application/pdf" ? "PDF" : "File"}</span>
                  </span>
                )}
              </a>
              <span className="truncate text-sm text-muted" title={r.name}>{r.name}</span>
              <button type="button" onClick={() => void drop(r)} className="min-h-11 w-fit text-sm font-bold text-rose-500 underline">
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">None attached.</p>
      )}
      {canAttach && receipts.length < 6 ? (
        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-lg px-3 font-bold text-pacific-500 ring-1 ring-pacific-500/40 focus-within:outline focus-within:outline-3 focus-within:outline-pacific-500">
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={CLIP} />
          </svg>
          {busy ? "Uploading…" : "Attach receipt"}
          <input
            ref={input}
            type="file"
            accept="image/*,application/pdf"
            multiple
            disabled={busy}
            onChange={(e) => void attach(e.target.files)}
            className="sr-only"
          />
        </label>
      ) : null}
      {error ? <p role="alert" className="text-sm font-bold text-rose-500">{error}</p> : null}
    </div>
  );
}

/**
 * Splitwise-style expenses. Anyone with the link can add, edit, attach
 * receipts or delete (no unlock). Each phone can pick "who am I" so balances
 * read "you owe / you're owed"; it's optional, not a gate.
 */
export function ExpenseSplitter({ seedExpenses, seedPeople }: { seedExpenses: Expense[]; seedPeople: Person[] }) {
  const { items: expenses } = useEntityList("expenses", seedExpenses);
  const { items: people } = useEntityList("people", seedPeople);
  const { byExpense, available: receiptsAvailable } = useReceipts();
  const [me, setMe] = useMe();
  const now = usePacificNow();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [paying, setPaying] = useState<{ draft: PaymentDraft; initial?: Expense } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Splitwise's default: each person owes whoever paid for their share.
  // "Fewest payments" (simplified debts) is opt-in.
  const [simplify, setSimplify] = useState(false);

  const personOf = useCallback((id: string) => people.find((p) => p.id === id), [people]);
  const known = Boolean(me && personOf(me));
  const nameOf = useCallback((id: string) => (id === me && known ? "You" : personOf(id)?.name ?? "Someone"), [me, known, personOf]);

  const balances = useMemo(() => computeBalances(expenses, people.map((p) => p.id)), [expenses, people]);
  const direct = useMemo(() => pairwiseDebts(expenses), [expenses]);
  const simplified = useMemo(() => settleUp(balances), [balances]);
  const transfers = simplify ? simplified : direct;
  const myBalance = balances.find((b) => b.personId === me);
  const myTransfers = transfers.filter((t) => t.fromId === me || t.toId === me);
  const owedNow = useCallback(
    (fromId: string, toId: string) => direct.find((t) => t.fromId === fromId && t.toId === toId)?.amount ?? 0,
    [direct],
  );
  const spending = expenses.filter((e) => e.category !== "settlement");
  const total = spending.filter((e) => !isUnpaid(e)).reduce((sum, e) => sum + e.amount, 0);
  const unpaidTotal = spending.filter(isUnpaid).reduce((sum, e) => sum + e.amount, 0);
  // Null only before hydration; the form and settle-up buttons are used after it.
  const today = now?.date ?? FIRST_TRIP_DAY;

  const byDay = useMemo(() => {
    const groups = new Map<string, Expense[]>();
    for (const e of [...expenses].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))) {
      groups.set(e.date, [...(groups.get(e.date) ?? []), e]);
    }
    return [...groups.entries()];
  }, [expenses]);

  // "/money#add" (the Add expense button on every page) opens the form.
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#add") {
        setEditing(null);
        setPaying(null);
        setAdding(true);
        history.replaceState(null, "", window.location.pathname + window.location.search);
        scrollToForm();
      }
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  const save = useCallback(async (expense: Expense, files: File[]) => {
    await upsert("expenses", expense);
    setAdding(false);
    setEditing(null);
    setPaying(null);
    setOpenId(expense.id);
    if (files.length === 0) return;
    const failed: string[] = [];
    for (const file of files) {
      try {
        await uploadReceipt(expense.id, file);
      } catch (err) {
        failed.push(err instanceof Error ? err.message : file.name);
      }
    }
    if (failed.length > 0) setError(`Saved "${expense.description}", but a receipt didn't upload: ${failed.join(" ")} Open the expense to try again.`);
    else setNotice(`Saved with ${files.length} receipt${files.length === 1 ? "" : "s"}.`);
  }, []);

  /** Open the payment form, pre-filled (amount and people can be changed). */
  function startPayment(draft: PaymentDraft, initial?: Expense) {
    setAdding(false);
    setEditing(null);
    setNotice(null);
    setError(null);
    setPaying({ draft, initial });
    scrollToForm();
  }

  async function deleteExpense(expense: Expense) {
    const n = byExpense.get(expense.id)?.length ?? 0;
    const extra = n > 0 ? ` and its ${n === 1 ? "receipt" : `${n} receipts`}` : "";
    if (!window.confirm(`Delete "${expense.description}" (${money(expense.amount)})${extra} for everyone?`)) return;
    setError(null);
    try {
      await remove("expenses", expense.id);
      dropMemoryReceipts(expense.id);
      setOpenId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't delete.");
    }
  }

  /** Edit an expense, or a payment in the payment form. */
  function startEdit(e: Expense) {
    if (e.category === "settlement") return startPayment({ fromId: e.payerId, toId: e.participantIds[0] ?? "" }, e);
    setAdding(false);
    setPaying(null);
    setNotice(null);
    setEditing(e);
    scrollToForm();
  }

  const formOpen = adding || editing !== null || paying !== null;

  return (
    <div className="flex flex-col gap-6">
      {/* Add (or edit) */}
      <section id="add-expense" className="scroll-mt-20">
        {formOpen ? (
          <div className="rounded-xl border-2 border-ember-500 bg-surface p-4">
            {paying ? (
              <PaymentForm
                key={paying.initial?.id ?? `${paying.draft.fromId}-${paying.draft.toId}`}
                people={people}
                today={today}
                draft={paying.draft}
                initial={paying.initial}
                owedNow={owedNow}
                receiptsAvailable={receiptsAvailable}
                onSave={save}
                onCancel={() => setPaying(null)}
              />
            ) : (
            <AddExpenseForm
              key={editing?.id ?? "new"}
              people={people}
              me={known ? me : null}
              today={today}
              initial={editing ?? undefined}
              receiptsAvailable={receiptsAvailable}
              onSave={save}
              onCancel={() => {
                setAdding(false);
                setEditing(null);
              }}
            />
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setAdding(true);
            }}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-ember-500 text-lg font-extrabold text-white"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add an expense
          </button>
        )}
      </section>

      {error ? <p role="alert" className="rounded-lg bg-surface p-3 text-sm font-bold text-rose-500 ring-1 ring-rose-400">{error}</p> : null}
      {notice && !error ? <p role="status" className="text-sm font-bold text-ember-600">{notice}</p> : null}

      {/* Me */}
      {known ? (
        <section className="flex flex-col gap-4 rounded-xl border border-sand-200 bg-surface p-4">
          <div className="flex items-center gap-3">
            <Avatar person={personOf(me!)} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">
                {personOf(me!)?.name} ·{" "}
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
            <ul className="flex flex-col divide-y divide-sand-200 border-t border-sand-200" aria-label={simplify ? "Your payments, fewest-payments plan" : "Who you owe and who owes you"}>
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
                      onClick={() => startPayment({ fromId: t.fromId, toId: t.toId, amount: t.amount })}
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
      ) : (
        <section className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-surface p-4">
          <h3 className="text-lg font-extrabold text-ink-900">Which one is you?</h3>
          <p className="text-sm text-ink-800">Optional. Pick your name once on this phone to see what you owe and what you&apos;re owed.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {people.map((p) => (
              <button key={p.id} type="button" onClick={() => setMe(p.id)} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-left font-bold text-ink-900 ring-1 ring-sand-300">
                <Avatar person={p} />
                {p.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Everyone */}
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-extrabold text-ink-900">Group balances</h3>
          <span className="text-right text-sm text-muted">
            Trip spend {money(total)}
            {unpaidTotal > 0 ? <span className="block text-rose-500">+ {money(unpaidTotal)} booked, not paid yet</span> : null}
          </span>
        </div>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {balances.map((b) => (
            <li key={b.personId} className="flex min-h-14 items-center gap-3 rounded-xl bg-surface px-3 ring-1 ring-sand-200">
              <Avatar person={personOf(b.personId)} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink-900">{personOf(b.personId)?.name}</span>
                <span className="block text-sm text-muted">
                  paid {money(b.paid)} · share {money(b.owes)}
                  {b.settled > 0.005 ? ` · paid back ${money(b.settled)}` : b.settled < -0.005 ? ` · got back ${money(b.settled)}` : ""}
                </span>
              </span>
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
      </section>

      {/* Who owes whom */}
      <section className="flex flex-col gap-2">
        <h3 className="text-lg font-extrabold text-ink-900">Who owes whom</h3>
        <div role="group" aria-label="How to settle up" className="grid grid-cols-2 gap-1 rounded-xl bg-sand-100 p-1">
          {[
            { on: false, label: "Pay who paid", hint: `${direct.length} ${direct.length === 1 ? "payment" : "payments"}` },
            { on: true, label: "Fewest payments", hint: `${simplified.length} ${simplified.length === 1 ? "payment" : "payments"}` },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={simplify === o.on}
              onClick={() => setSimplify(o.on)}
              className={`flex min-h-12 flex-col items-center justify-center rounded-lg px-2 text-sm font-bold ${simplify === o.on ? "bg-surface text-ink-900 shadow-sm ring-1 ring-sand-300" : "text-ink-800"}`}
            >
              {o.label}
              <span className="text-xs font-normal text-muted">{o.hint}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">
          {simplify
            ? "Same totals, fewer payments: some people pay someone other than the person who paid for them."
            : "Everyone pays back the person who paid for their share, like Splitwise."}
        </p>
        {transfers.length === 0 ? (
          <p className="rounded-xl bg-surface p-4 text-base text-ink-800 ring-1 ring-sand-200">Everyone is settled up.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-sand-200 rounded-xl bg-surface ring-1 ring-sand-200">
            {transfers.map((t) => (
              <li key={`${t.fromId}-${t.toId}`} className="flex min-h-14 flex-wrap items-center gap-2 px-3 py-1 text-sm">
                <Avatar person={personOf(t.fromId)} />
                <span className="min-w-0 flex-1 text-base text-ink-900">
                  <b>{nameOf(t.fromId)}</b> {t.fromId === me && known ? "owe" : "owes"} <b>{nameOf(t.toId)}</b>
                </span>
                <span className="font-bold text-ink-900">{money(t.amount)}</span>
                <button type="button" onClick={() => startPayment({ fromId: t.fromId, toId: t.toId, amount: t.amount })} className="min-h-11 px-2 font-bold text-pacific-500 underline">
                  Paid
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={() => startPayment({ fromId: known && me ? me : "", toId: "" })}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-bold text-pacific-500 ring-1 ring-pacific-500/40"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12h14M13 7l5 5-5 5" />
          </svg>
          Record a payment
        </button>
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
                  const shares = sharesOf(e);
                  const myShare = me ? shares.get(me) ?? 0 : 0;
                  const paidIt = known && e.payerId === me;
                  const mine = !known ? 0 : paidIt ? e.amount - myShare : -myShare;
                  const open = openId === e.id;
                  const settle = e.category === "settlement";
                  const unpaid = !settle && isUnpaid(e);
                  const receipts = byExpense.get(e.id) ?? [];
                  const { text: title, cashback } = parseCashback(e.description);
                  return (
                    <li key={e.id}>
                      <div className="flex items-center">
                      <button type="button" onClick={() => setOpenId(open ? null : e.id)} aria-expanded={open} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 pl-3 pr-1 text-left">
                        <CategoryTile category={e.category} />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="flex items-center gap-1.5 font-bold text-ink-900">
                            <span className="truncate">{title}</span>
                            {receipts.length > 0 ? (
                              <svg role="img" aria-label={`${receipts.length} receipt${receipts.length === 1 ? "" : "s"}`} viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                <path d={CLIP} />
                              </svg>
                            ) : null}
                          </span>
                          <span className="text-sm text-muted">
                            {settle ? "Payment" : unpaid ? (
                              <span className="font-bold text-rose-500">Not paid yet · {money(e.amount)}</span>
                            ) : `${nameOf(e.payerId)} paid ${money(e.amount)}${cashback ? " after cashback" : ""}`}
                          </span>
                        </span>
                        <span className="shrink-0 text-right text-sm">
                          {settle ? (
                            <span className="font-bold text-pacific-500">{money(e.amount)}</span>
                          ) : unpaid ? (
                            known && myShare > 0 ? (
                              <><span className="block text-muted">your share</span><b className="text-ink-900">{money(myShare)}</b></>
                            ) : (
                              <span className="font-bold text-ink-900">{money(e.amount)}</span>
                            )
                          ) : !known ? (
                            <span className="font-bold text-ink-900">{money(e.amount)}</span>
                          ) : mine > 0.005 ? (
                            <><span className="block text-muted">you lent</span><b className="text-ember-600">{money(mine)}</b></>
                          ) : mine < -0.005 ? (
                            <><span className="block text-muted">you owe</span><b className="text-rose-500">{money(mine)}</b></>
                          ) : (
                            <span className="text-muted">not involved</span>
                          )}
                        </span>
                      </button>
                      {(
                        <button
                          type="button"
                          onClick={() => startEdit(e)}
                          aria-label={`Edit ${title}`}
                          className="mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-pacific-500"
                        >
                          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" />
                          </svg>
                        </button>
                      )}
                      </div>
                      {open ? (
                        <div className="flex flex-col gap-4 bg-sand-50 px-4 py-3 text-sm text-ink-800">
                          {unpaid ? (
                            <p className="text-ink-900">
                              <b>Booked, not paid yet.</b> It isn&apos;t in who owes whom until someone pays: then tap Edit and pick who paid.
                            </p>
                          ) : null}
                          {cashback ? (
                            <p className="text-ink-900">
                              Charged {money(cashback.original)} · {cashback.kind === "percent" ? `${cashback.value}% cashback` : "discount"} −{money(cashbackAmount(cashback))} ·{" "}
                              <b>split {money(e.amount)}</b>
                            </p>
                          ) : null}
                          {!settle ? (
                            <div className="flex flex-col gap-1">
                              <p className="font-bold text-ink-900">
                                {e.split ? SPLIT_LABEL[e.split.mode] : shares.size === people.length ? "Split equally, everyone" : `Split equally, ${shares.size} people`}
                              </p>
                              <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                                {[...shares].map(([id, amt]) => (
                                  <li key={id} className="flex justify-between gap-3 py-0.5">
                                    <span>
                                      {personOf(id)?.name ?? "?"}
                                      {e.split?.mode === "shares" ? <span className="text-muted"> · {e.split.parts[id]} {e.split.parts[id] === 1 ? "share" : "shares"}</span> : null}
                                      {e.split?.mode === "percent" ? <span className="text-muted"> · {e.split.parts[id]}%</span> : null}
                                    </span>
                                    <b className="text-ink-900">{money(amt)}</b>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                          <p className="text-muted">{EXPENSE_CATEGORIES.find((c) => c.key === e.category)?.label ?? (settle ? "Settle-up payment" : e.category)}</p>
                          {receiptsAvailable || receipts.length > 0 ? (
                            <ReceiptStrip expenseId={e.id} receipts={receipts} canAttach={receiptsAvailable} />
                          ) : null}
                          <div className="flex flex-wrap gap-3">
                            {(
                              <button
                                type="button"
                                onClick={() => startEdit(e)}
                                className="min-h-11 rounded-lg px-3 font-bold text-pacific-500 ring-1 ring-pacific-500/40"
                              >
                                {settle ? "Edit payment" : unpaid ? "Set who paid" : "Edit or change the price"}
                              </button>
                            )}
                            <button type="button" onClick={() => void deleteExpense(e)} className="min-h-11 rounded-lg px-3 font-bold text-rose-500 ring-1 ring-rose-400">
                              Delete
                            </button>
                          </div>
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
