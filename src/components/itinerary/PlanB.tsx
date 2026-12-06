import { DirectionsButtons } from "@/components/places/DirectionsButtons";
import { filmySpotsForDay, placeById } from "@/lib/trip/lookup";
import type { Day } from "@/lib/types";

/** The fallback for a fragile day (e.g. Highway 1 closed), shown above the timeline. */
export function PlanB({ planB, dayId }: { planB: NonNullable<Day["planB"]>; dayId: string }) {
  const filmy = filmySpotsForDay(dayId).filter((f) => f.planBOnly);
  return (
    <details className="group rounded-xl border-2 border-rose-400 bg-surface">
      <summary className="flex min-h-14 cursor-pointer list-none flex-col gap-0.5 p-4">
        <span className="text-base font-extrabold text-ink-900">Plan B: {planB.title}</span>
        <span className="text-sm text-rose-500">{planB.trigger}</span>
      </summary>
      <ol className="flex list-decimal flex-col gap-2 border-t border-sand-200 py-4 pl-9 pr-4 text-sm leading-relaxed text-ink-800">
        {planB.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      {filmy.length > 0 ? (
        <ul className="flex flex-col gap-3 border-t border-sand-200 p-4">
          {filmy.map((spot) => {
            const place = placeById(spot.placeId);
            return (
              <li key={spot.id} className="flex flex-col gap-2 rounded-lg bg-glow-300/35 p-3">
                <span className="text-sm font-extrabold text-ink-900">
                  Filmy detour: {spot.film} ({spot.language}, {spot.year}){spot.confidence === "likely" ? " · likely" : ""}
                </span>
                <span className="text-sm text-ink-800">{place?.name}</span>
                {place && place.lat != null ? <DirectionsButtons target={place} mode={place.mode} /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </details>
  );
}
