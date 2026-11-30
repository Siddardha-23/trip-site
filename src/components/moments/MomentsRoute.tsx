import { ROUTE_POINTS } from "@/lib/maps/route";
import type { Trip } from "@/lib/types";
import { IconChip } from "@/components/ui/IconChip";

// Map pin (0 0 24 24 viewBox, stroke-only) for each route anchor point.
const PIN_ICON =
  "M12 21s-6-5.686-6-10a6 6 0 0 1 12 0c0 4.314-6 10-6 10Zm0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z";

/**
 * A compact, chip-based route strip for the recap. Uses the fixed anchor
 * points from the map route and the trip's transcribed intercity totals.
 */
export function MomentsRoute({ trip }: { trip: Trip }) {
  return (
    <section className="mx-auto w-full max-w-3xl px-6 py-10">
      <h2 className="mb-4 text-center text-sm font-semibold uppercase tracking-wide text-muted">
        The route
      </h2>
      <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3 text-sm">
        {ROUTE_POINTS.map((point, i) => (
          <li key={point.id} className="flex items-center gap-2">
            <IconChip icon={PIN_ICON} tone="neutral">
              {point.label}
            </IconChip>
            {i < ROUTE_POINTS.length - 1 ? (
              <span aria-hidden className="text-ember-500">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-center text-sm text-muted">
        About {trip.totalIntercityMiles.toLocaleString()} mi ·{" "}
        {trip.totalDrivingHours} hr of driving · {trip.overnightSummary}
      </p>
    </section>
  );
}
