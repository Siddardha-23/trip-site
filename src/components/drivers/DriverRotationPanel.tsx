"use client";

import { useMemo } from "react";
import { useEntityList } from "@/hooks/use-entity-list";
import { EmptyState } from "@/components/ui/EmptyState";
import { DRIVE_ICON } from "@/lib/itinerary/stop-icons";
import type { Person } from "@/lib/types";

/**
 * Driver-rotation tracker. Lists the travelers marked as able to drive (set in
 * the Group section) as car-icon avatar chips, and tucks the long Day 1 desert
 * driving note behind a details expander so the surface stays clean.
 */
export function DriverRotationPanel({ seedPeople }: { seedPeople: Person[] }) {
  const { items: people } = useEntityList("people", seedPeople);
  const drivers = useMemo(() => people.filter((p) => p.canDrive), [people]);

  return (
    <div className="flex flex-col gap-4">
      <details className="group rounded-2xl border border-ember-400/60 bg-ember-500/10 p-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-clay-700">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
            aria-hidden
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
          Rotate only between listed, rested drivers.
        </summary>
        <p className="mt-2 text-sm text-muted">
          Day 1 (Tempe → San Diego) is the longest leg: about 390 miles and
          8 hours of driving on I-10 and CA-78, no I-8, ending with the dark
          mountain road to Miramar. Fill the tank the night before, and swap
          drivers at the dunes, the badlands and Palm Canyon. Day 5 (Atascadero →
          Big Sur → San Bruno) is the second long one, about 6h20m. On New
          Year&apos;s Eve one driver stays sober for the 1am drive back to San Bruno.
        </p>
      </details>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-muted">
          Listed drivers
        </h3>
        {drivers.length === 0 ? (
          <EmptyState
            title="No drivers listed yet"
            description="Mark travelers as drivers in the Group section to build the rotation."
          />
        ) : (
          <ul className="flex flex-wrap gap-2">
            {drivers.map((person) => (
              <li key={person.id}>
                <span className="inline-flex items-center gap-2 rounded-full bg-sand-100 py-1 pl-1 pr-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: person.avatarColor ?? "#64748b" }}
                    title={person.name}
                    aria-hidden
                  >
                    {person.name.trim().charAt(0).toUpperCase() || "?"}
                  </span>
                  <span className="text-sm font-medium text-ink-900">
                    {person.name}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-ember-600"
                    aria-label="can drive"
                  >
                    <path d={DRIVE_ICON} />
                  </svg>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
