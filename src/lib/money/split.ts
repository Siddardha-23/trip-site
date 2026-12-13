// Pure expense-split math. No I/O, no React — safe to unit test in isolation,
// and shared by the browser form and the /api/mutate validator.
// Given a set of expenses (each with a payer and how it is shared), compute each
// person's net balance and a short list of settle-up transfers.

import type { Expense, ExpenseSplit } from "@/lib/types";

/** A person's net position across all expenses, in USD. */
export interface Balance {
  personId: string;
  /** Total this person paid out. */
  paid: number;
  /** Total of this person's shares. */
  owes: number;
  /** paid - owes. Positive: others owe them; negative: they owe others. */
  net: number;
}

/** A suggested payment from one person to another to settle balances. */
export interface Transfer {
  fromId: string;
  toId: string;
  amount: number;
}

export type SplitMode = "equal" | ExpenseSplit["mode"];

/** Round to cents to avoid floating-point drift in displayed figures. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Divide `amount` across people by weight, in whole cents, so the shares always
 * add up to the amount exactly (largest-remainder method). Leftover pennies on
 * ties rotate by `seed`, so the same person doesn't always pay the extra cent.
 */
function allocate(amount: number, weights: [string, number][], seed = 0): Map<string, number> {
  const out = new Map<string, number>();
  const cents = Math.round(amount * 100);
  const total = weights.reduce((sum, [, w]) => sum + w, 0);
  if (total <= 0 || cents <= 0) {
    for (const [id] of weights) out.set(id, 0);
    return out;
  }
  const raw = weights.map(([id, w], i) => ({ id, i, exact: (cents * w) / total }));
  let given = 0;
  for (const r of raw) {
    const floor = Math.floor(r.exact + 1e-9);
    out.set(r.id, floor);
    given += floor;
  }
  const frac = (r: { exact: number }) => r.exact - Math.floor(r.exact + 1e-9);
  const n = raw.length;
  const turn = (i: number) => (i - (seed % n) + n) % n;
  const order = [...raw].sort((a, b) => frac(b) - frac(a) || turn(a.i) - turn(b.i));
  for (let k = 0; k < cents - given; k++) {
    const r = order[k % order.length];
    out.set(r.id, (out.get(r.id) ?? 0) + 1);
  }
  for (const [id, c] of out) out.set(id, c / 100);
  return out;
}

/**
 * What each person owes for one expense, in dollars (sums to the amount).
 * Equal split when there is no `split`; otherwise by exact amounts, shares or
 * percentages. People with a zero part are left out.
 */
export function sharesOf(
  expense: Pick<Expense, "amount" | "participantIds" | "split"> & { id?: string },
): Map<string, number> {
  const { amount, participantIds, split } = expense;
  const seed = hash(expense.id ?? "");
  if (!split || !split.parts) {
    return allocate(amount, participantIds.map((id) => [id, 1]), seed);
  }
  const entries = Object.entries(split.parts).filter(([, v]) => Number.isFinite(v) && v > 0);
  if (split.mode === "exact") {
    // Already dollars; normalise to cents in case of float noise.
    return allocate(amount, entries.map(([id, v]) => [id, round2(v)]), seed);
  }
  return allocate(amount, entries, seed);
}

/** Small stable string hash (for rotating leftover pennies). */
function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Returns a problem with a split, or null when it is usable. `amount` is the
 * expense total; `participantIds` must be exactly the people with a part > 0.
 */
export function splitProblem(amount: number, participantIds: string[], split: ExpenseSplit | null | undefined): string | null {
  if (participantIds.length === 0) return "Pick who shares it.";
  if (!split) return null;
  if (!split.parts || typeof split.parts !== "object") return "Bad split.";
  if (!["exact", "shares", "percent"].includes(split.mode)) return "Bad split type.";
  const entries = Object.entries(split.parts);
  if (entries.length === 0 || entries.length > 20) return "Pick who shares it.";
  for (const [id, v] of entries) {
    if (typeof id !== "string" || id.length > 40) return "Bad person in the split.";
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 50000) return "Split numbers must be zero or more.";
  }
  const positive = entries.filter(([, v]) => v > 0).map(([id]) => id).sort();
  const people = [...new Set(participantIds)].sort();
  if (positive.length === 0) return "Give at least one person a part.";
  if (positive.join("|") !== people.join("|")) return "The split must cover exactly the people sharing it.";
  const sum = entries.reduce((s, [, v]) => s + v, 0);
  if (split.mode === "exact" && Math.abs(round2(sum) - round2(amount)) > 0.009) {
    return `The amounts add up to $${round2(sum).toFixed(2)}, not $${round2(amount).toFixed(2)}.`;
  }
  if (split.mode === "percent" && Math.abs(sum - 100) > 0.01) {
    return `The percentages add up to ${round2(sum)}%, not 100%.`;
  }
  return null;
}

/**
 * Compute net balances for the given people across the given expenses. The
 * payer is credited the full amount; each sharer is charged their share.
 * People with no activity still appear with zeros.
 */
export function computeBalances(expenses: Expense[], personIds: string[]): Balance[] {
  const paid = new Map<string, number>();
  const owes = new Map<string, number>();
  for (const id of personIds) {
    paid.set(id, 0);
    owes.set(id, 0);
  }

  for (const expense of expenses) {
    const shares = sharesOf(expense);
    if (shares.size === 0) continue;
    paid.set(expense.payerId, (paid.get(expense.payerId) ?? 0) + expense.amount);
    for (const [personId, share] of shares) {
      owes.set(personId, (owes.get(personId) ?? 0) + share);
    }
  }

  // Include any ids that appear only in expenses (payer/participant not in list).
  const allIds = new Set<string>(personIds);
  for (const id of paid.keys()) allIds.add(id);
  for (const id of owes.keys()) allIds.add(id);

  return Array.from(allIds).map((personId) => {
    const p = round2(paid.get(personId) ?? 0);
    const o = round2(owes.get(personId) ?? 0);
    return { personId, paid: p, owes: o, net: round2(p - o) };
  });
}

/**
 * Suggest a small set of transfers that settle the balances. Greedy matching:
 * repeatedly pay the largest debtor toward the largest creditor. Amounts below
 * one cent are treated as settled. The result is not guaranteed to be the
 * theoretical minimum number of transfers but is small and correct.
 */
export function settleUp(balances: Balance[]): Transfer[] {
  const creditors = balances
    .filter((b) => b.net > 0.005)
    .map((b) => ({ id: b.personId, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);
  const debtors = balances
    .filter((b) => b.net < -0.005)
    .map((b) => ({ id: b.personId, amount: -b.net }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: Transfer[] = [];
  let ci = 0;
  let di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const amount = round2(Math.min(creditor.amount, debtor.amount));
    if (amount > 0) {
      transfers.push({ fromId: debtor.id, toId: creditor.id, amount });
    }
    creditor.amount = round2(creditor.amount - amount);
    debtor.amount = round2(debtor.amount - amount);
    if (creditor.amount <= 0.005) ci += 1;
    if (debtor.amount <= 0.005) di += 1;
  }

  return transfers;
}
