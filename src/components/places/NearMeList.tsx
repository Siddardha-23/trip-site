"use client";

import { useMemo, useState } from "react";
import { DirectionsButtons } from "@/components/places/DirectionsButtons";
import { useMyLocation } from "@/hooks/use-my-location";
import { formatMiles, haversineMiles } from "@/lib/geo/distance";
import { filmySpots, places, trip } from "@/lib/seed/trip-seed";
import type { Place } from "@/lib/types";

type Filter = "all" | "plan" | "filmy" | "gems" | "food";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "plan", label: "On the plan" },
  { key: "filmy", label: "Filmy spots" },
  { key: "gems", label: "Hidden gems" },
  { key: "food", label: "Food" },
];

interface Spot {
  place: Place & { lat: number; lng: number };
  dayNumber: number | null;
  tags: Set<Filter>;
  order: number;
}

function buildSpots(): Spot[] {
  const byId = new Map<string, Spot>();
  let order = 0;
  const touch = (placeId: string | undefined, tag: Filter, dayNumber: number | null) => {
    if (!placeId) return;
    const place = places.find((p) => p.id === placeId);
    if (!place || place.lat == null || place.lng == null) return;
    let spot = byId.get(placeId);
    if (!spot) {
      spot = { place: place as Spot["place"], dayNumber, tags: new Set<Filter>(), order: order++ };
      byId.set(placeId, spot);
    }
    spot.tags.add(tag);
    if (place.category === "food") spot.tags.add("food");
  };
  for (const day of trip.days) {
    for (const stop of day.stops) touch(stop.placeId, stop.kind === "meal" ? "food" : "plan", day.dayNumber);
    for (const gem of day.experiences?.hiddenGems ?? []) touch(gem.placeId, "gems", day.dayNumber);
  }
  for (const spot of filmySpots) {
    const day = trip.days.find((d) => d.id === spot.dayId);
    // Plan-B-only spots aren't on the normal route; list them as extras.
    touch(spot.placeId, "filmy", spot.planBOnly ? null : (day?.dayNumber ?? null));
  }
  return [...byId.values()];
}

const SPOTS = buildSpots();

/** Every place on the trip, filterable, sortable by distance from the phone. */
export function NearMeList() {
  const spots = SPOTS;
  const [filter, setFilter] = useState<Filter>("all");
  const { position, status, request } = useMyLocation();

  const shown = useMemo(() => {
    const list = spots.filter((s) => filter === "all" || s.tags.has(filter));
    const withDistance = list.map((s) => ({
      ...s,
      miles: position ? haversineMiles(position, s.place) : null,
    }));
    return position
      ? withDistance.sort((a, b) => (a.miles ?? 0) - (b.miles ?? 0))
      : withDistance.sort((a, b) => a.order - b.order);
  }, [spots, filter, position]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-ink-900">Places</h2>
        {status === "on" ? (
          <span className="text-sm font-bold text-ember-600">Sorted by distance from you</span>
        ) : (
          <button
            type="button"
            onClick={request}
            disabled={status === "asking"}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-ink-900 px-4 text-sm font-bold text-white disabled:opacity-60"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
            {status === "asking" ? "Finding you…" : "Sort by nearest (asks for location)"}
          </button>
        )}
      </div>
      {status === "denied" ? (
        <p className="text-sm text-rose-500">Location is off for this site. The list stays in trip order; Directions still works.</p>
      ) : null}
      {status === "unavailable" ? (
        <p className="text-sm text-rose-500">Couldn&apos;t get a location fix. Try again in the open, or use trip order.</p>
      ) : null}

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter places">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            onClick={() => setFilter(key)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${
              filter === key ? "bg-ember-500 text-white" : "bg-surface text-ink-800 ring-1 ring-sand-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-muted">Nothing in this filter yet.</p>
      ) : (
        <ul className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-surface">
          {shown.map(({ place, dayNumber, miles, tags }, i) => {
            const prevDay = i > 0 ? shown[i - 1].dayNumber : undefined;
            const showDayHeader = !position && dayNumber !== prevDay;
            return (
              <li key={place.id}>
                {showDayHeader ? (
                  <p className="bg-sand-100 px-4 py-1.5 text-sm font-extrabold text-ink-800">
                    {dayNumber ? `Day ${dayNumber}` : "Detours and extras"}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3">
                  <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
                    <span className="text-base font-extrabold leading-snug text-ink-900">{place.name}</span>
                    <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                      {miles != null ? <span className="text-ink-900">{formatMiles(miles)}</span> : null}
                      {position && dayNumber ? <span className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">Day {dayNumber}</span> : null}
                      {tags.has("filmy") ? <span className="rounded-md bg-glow-300/60 px-2 py-0.5 text-ink-900">Filmy</span> : null}
                      {tags.has("gems") ? <span className="rounded-md bg-sand-100 px-2 py-0.5 text-ember-600">Hidden gem</span> : null}
                      <span className="font-normal text-muted">{place.city}</span>
                    </span>
                  </div>
                  <DirectionsButtons target={place} mode={place.mode} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
