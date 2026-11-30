import type { Day } from "@/lib/types";
import { IconChip } from "@/components/ui/IconChip";

// Calendar glyph (0 0 24 24 viewBox, stroke-only) for the day chip header.
const DAY_ICON =
  "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z";

/** Day-by-day highlight cards for the recap, read straight from the seed. */
export function MomentsDays({ days }: { days: Day[] }) {
  // The checkout day is a departure note, not a highlight; skip empty days.
  const highlights = days.filter((day) => day.overnight !== null);

  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-10">
      <h2 className="mb-6 text-center text-xl font-semibold tracking-tight text-ink-900">
        Day by day
      </h2>
      <ol className="flex flex-col gap-4">
        {highlights.map((day) => (
          <li
            key={day.id}
            className="rounded-2xl border border-[color:var(--border)] border-l-4 border-l-ember-400 bg-surface p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <IconChip icon={DAY_ICON}>Day {day.dayNumber}</IconChip>
                <h3 className="text-lg font-semibold text-ink-900">
                  {day.title}
                </h3>
              </div>
              <span className="text-xs text-muted">
                {day.weekday}, {day.date}
              </span>
            </div>
            <p className="mt-3 text-sm text-ink-800">{day.summary}</p>
            {day.overnight ? (
              <p className="mt-2 text-xs font-medium text-clay-700">
                Night · {day.overnight}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
