// Card cashback or a discount taken off an expense before it is split.
// Stored as a readable suffix on the description, e.g.
//   "Hotel, LA: Rosemead Motel · after 10% cashback on $412.88"
//   "Dinner · after $20.00 off $180.00"
// so everyone sees why the amount is lower, with no extra database column.

import { round2 } from "@/lib/money/split";

export interface Cashback {
  kind: "percent" | "dollars";
  /** Percent (0-100) or dollars taken off. */
  value: number;
  /** The price before cashback, as charged on the card. */
  original: number;
}

/** Dollars taken off. */
export function cashbackAmount(cb: Cashback): number {
  return round2(cb.kind === "percent" ? (cb.original * cb.value) / 100 : cb.value);
}

/** The amount left to split after the cashback. */
export function afterCashback(cb: Cashback): number {
  return round2(cb.original - cashbackAmount(cb));
}

/** A problem with the cashback, or null when it is usable. */
export function cashbackProblem(cb: Cashback): string | null {
  if (!(cb.original > 0)) return "Enter the price first.";
  if (!(cb.value > 0)) return "Enter the cashback.";
  if (cb.kind === "percent" && cb.value >= 100) return "Cashback must be under 100%.";
  if (afterCashback(cb) <= 0) return "The cashback can't be the whole price.";
  return null;
}

/** " · after 10% cashback on $412.88" */
export function cashbackSuffix(cb: Cashback): string {
  return cb.kind === "percent"
    ? ` · after ${round2(cb.value)}% cashback on $${cb.original.toFixed(2)}`
    : ` · after $${cb.value.toFixed(2)} off $${cb.original.toFixed(2)}`;
}

/** Splits a stored description into the plain text and its cashback, if any. */
export function parseCashback(description: string): { text: string; cashback: Cashback | null } {
  const pct = description.match(/^(.*) · after (\d+(?:\.\d+)?)% cashback on \$(\d+(?:\.\d+)?)$/);
  if (pct) return { text: pct[1], cashback: { kind: "percent", value: Number(pct[2]), original: Number(pct[3]) } };
  const off = description.match(/^(.*) · after \$(\d+(?:\.\d+)?) off \$(\d+(?:\.\d+)?)$/);
  if (off) return { text: off[1], cashback: { kind: "dollars", value: Number(off[2]), original: Number(off[3]) } };
  return { text: description, cashback: null };
}

/** Description with the cashback suffix, kept within the 120-character limit. */
export function withCashback(text: string, cb: Cashback | null): string {
  const suffix = cb ? cashbackSuffix(cb) : "";
  return text.trim().slice(0, 120 - suffix.length) + suffix;
}

