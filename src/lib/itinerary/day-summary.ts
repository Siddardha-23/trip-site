// Derived, presentation-only summary figures for a Day. Computed from the seed
// data the Day already holds (legs/stops) — no figures are invented and the
// seed is never mutated. Plain data module so server components can use it.
import type { Day } from "@/lib/types";

/** At-a-glance figures for a day's visual summary chips. */
export interface DaySummary {
  /** Sum of day.legs[].miles. */
  totalMiles: number;
  /** Lower/upper drive-time bounds summed across legs, in hours. */
  driveHoursLow: number;
  driveHoursHigh: number;
  /** A compact drive-time label, e.g. "~5-6 hr" or "~2.75 hr". */
  driveLabel: string;
  /** Number of scheduled stops. */
  stopCount: number;
  /** Overnight base, or "Checkout" for the departure day. */
  overnightLabel: string;
}

/** Round to at most one decimal, trimming a trailing ".0". */
function tidy(n: number): string {
  return Number(n.toFixed(1)).toString();
}

/** Build the derived summary figures for a day from its existing legs/stops. */
export function daySummary(day: Day): DaySummary {
  const totalMiles = day.legs.reduce((sum, leg) => sum + leg.miles, 0);
  const driveHoursLow = day.legs.reduce(
    (sum, leg) => sum + leg.driveTimeHoursLow,
    0,
  );
  const driveHoursHigh = day.legs.reduce(
    (sum, leg) => sum + leg.driveTimeHoursHigh,
    0,
  );

  let driveLabel = "";
  if (day.legs.length > 0) {
    driveLabel =
      driveHoursLow === driveHoursHigh
        ? `~${tidy(driveHoursHigh)} hr`
        : `~${tidy(driveHoursLow)}-${tidy(driveHoursHigh)} hr`;
  }

  return {
    totalMiles,
    driveHoursLow,
    driveHoursHigh,
    driveLabel,
    stopCount: day.stops.length,
    overnightLabel: day.overnight ?? "Checkout",
  };
}
