import { DirectionsButtons } from "@/components/places/DirectionsButtons";
import { filmySpotsForDay, placeById } from "@/lib/trip/lookup";
import type { Day } from "@/lib/types";

/** Up to three hidden gems plus the day's filmy spots — extras if there's time. */
export function DayExtras({ day }: { day: Day }) {
  // Skip gems that are already stops today: "if there's time" means extras.
  const stopPlaces = new Set(day.stops.map((s) => s.placeId).filter(Boolean));
  const gems = (day.experiences?.hiddenGems ?? []).filter((g) => !g.placeId || !stopPlaces.has(g.placeId)).slice(0, 3);
  const seenFilms = new Set<string>();
  const filmy = filmySpotsForDay(day.id).filter((f) => {
    if (f.planBOnly || seenFilms.has(f.film)) return false;
    seenFilms.add(f.film);
    return true;
  });
  if (gems.length === 0 && filmy.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-extrabold text-ink-900">If there&apos;s time</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {filmy.map((spot) => {
          const place = placeById(spot.placeId);
          return (
            <li key={spot.id} className="flex flex-col gap-2 rounded-xl bg-glow-300/35 p-4">
              <span className="text-sm font-bold text-ink-800">
                Filmy spot · {spot.language} · {spot.year}
                {spot.confidence === "likely" ? " · likely" : ""}
              </span>
              <span className="text-base font-extrabold text-ink-900">{spot.film}</span>
              <span className="text-sm text-ink-800">{spot.shot}{place ? ` — ${place.name}` : ""}</span>
              {spot.recreate ? <span className="text-sm text-ink-800">Recreate it: {spot.recreate}</span> : null}
              {place && place.lat != null ? <DirectionsButtons target={place} mode={place.mode} /> : null}
              <a href={spot.source} target="_blank" rel="noopener noreferrer" className="w-fit text-sm text-muted underline">
                Source
              </a>
            </li>
          );
        })}
        {gems.map((gem) => {
          const place = placeById(gem.placeId);
          return (
            <li key={gem.title} className="flex flex-col gap-2 rounded-xl border border-sand-200 bg-surface p-4">
              <span className="text-sm font-bold text-ember-600">Hidden gem</span>
              <span className="text-base font-extrabold text-ink-900">{gem.title}</span>
              <span className="text-sm leading-relaxed text-ink-800">{gem.detail}</span>
              {place && place.lat != null ? <DirectionsButtons target={place} mode={place.mode} /> : null}
              {gem.source ? (
                <a href={gem.source} target="_blank" rel="noopener noreferrer" className="w-fit text-sm text-muted underline">
                  Source
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
