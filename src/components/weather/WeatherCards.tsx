"use client";

import { useEntityList } from "@/hooks/use-entity-list";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { WeatherCard } from "@/lib/types";

/**
 * Weather / road-check reminder cards from the seed: the Day 1 desert-drive
 * check and the New Year's Eve note. These are informational reminders, not a
 * live forecast feed.
 */
export function WeatherCards({ seed }: { seed: WeatherCard[] }) {
  const { items } = useEntityList("weatherCards", seed);

  if (items.length === 0) {
    return (
      <EmptyState
        title="No reminders yet"
        description="Weather and road-check reminders will appear here."
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((card) => (
        <Card key={card.id} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ember-500/15 text-clay-700">
              <Glyph path={ICONS.pin} />
            </span>
            <h3 className="font-medium text-ink-900">{card.location}</h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ember-500/10 px-2.5 py-1 text-xs font-medium text-clay-700">
              <Glyph path={ICONS.calendar} small />
              {card.date}
            </span>
          </div>
          {card.warnings.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {card.warnings.map((warning, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm text-muted"
                >
                  <span aria-hidden className="text-ember-600">
                    ⚠
                  </span>
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-xs font-medium text-muted hover:text-ink-800">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 transition-transform group-open:rotate-90"
                aria-hidden
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
              Guidance
            </summary>
            <p className="mt-2 text-sm text-ink-800">{card.guidance}</p>
          </details>
        </Card>
      ))}
    </div>
  );
}

const ICONS = {
  pin: "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
  calendar:
    "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
};

function Glyph({ path, small = false }: { path: string; small?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={small ? "h-3.5 w-3.5" : "h-4 w-4"}
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}
