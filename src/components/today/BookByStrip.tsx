"use client";

import Link from "next/link";
import { useEntityList } from "@/hooks/use-entity-list";
import { bookings as seedBookings } from "@/lib/seed/trip-seed";

function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** What still has to be booked, soonest first. Disappears once everything is done. */
export function BookByStrip({ today }: { today: string | null }) {
  const { items } = useEntityList("bookings", seedBookings);
  const open = items
    .filter((b) => b.status === "todo")
    .sort((a, b) => a.bookBy.localeCompare(b.bookBy) || Number(a.optional) - Number(b.optional));
  if (open.length === 0) return null;

  const shown = open.slice(0, 4);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-extrabold text-ink-900">Still to book</h2>
        <Link href="/bookings" className="inline-flex min-h-11 items-center text-sm font-bold text-pacific-500 underline">
          All {open.length}
        </Link>
      </div>
      <ul className="flex flex-col divide-y divide-sand-200">
        {shown.map((b) => {
          const late = today != null && b.bookBy < today;
          const due = today != null && b.bookBy === today;
          return (
            <li key={b.id} className="flex min-h-12 items-center gap-3 py-2">
              <span
                className={`w-16 shrink-0 rounded-md px-2 py-1 text-center text-xs font-extrabold ${
                  late || due ? "bg-rose-400 text-white" : "bg-sand-100 text-ink-800"
                }`}
              >
                {late ? "Late" : due ? "Today" : shortDate(b.bookBy)}
              </span>
              <span className="min-w-0 flex-1 text-sm font-bold text-ink-900">
                {b.title}
                {b.optional ? <span className="font-normal text-muted"> · optional</span> : null}
              </span>
              {b.cost ? <span className="hidden shrink-0 text-xs text-muted sm:inline">{b.cost}</span> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
