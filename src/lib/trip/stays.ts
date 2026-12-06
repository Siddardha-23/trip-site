import { photos, places, trip } from "@/lib/seed/trip-seed";
import type { Day } from "@/lib/types";
import { departLabel } from "@/lib/trip/legs";

/** One stretch of the trip spent sleeping in the same place. */
export interface Stay {
  city: string;
  /** Neighbourhood or hotel name. */
  where: string;
  /** Dates of the nights slept here (ISO). */
  nights: string[];
  days: Day[];
  /** Drive into this city: miles and the summed free-flow minutes (before stops). */
  driveIn?: { miles: number; minutes: number; leave?: string };
  photo?: string;
}

// The most recognisable photo for each overnight city (by day number).
const PHOTO_DAY: Record<string, number> = {
  "San Diego": 1,
  "Los Angeles": 2,
  Cambria: 4,
  "San Francisco": 6,
};

/** Group consecutive nights in the same city. */
export function tripStays(): Stay[] {
  const stays: Stay[] = [];
  for (const day of trip.days) {
    if (!day.overnight) continue;
    const last = stays[stays.length - 1];
    if (last && last.city === day.overnight) {
      last.nights.push(day.date);
      last.days.push(day);
      continue;
    }
    const miles = day.legs.reduce((sum, l) => sum + l.miles, 0);
    stays.push({
      city: day.overnight,
      where: day.lodging?.name ?? day.lodging?.area ?? day.overnight,
      nights: [day.date],
      days: [day],
      driveIn:
        miles > 0
          ? {
              miles,
              minutes: Math.round(day.legs.reduce((sum, l) => sum + l.driveTimeHoursLow, 0) * 60),
              // When the group leaves the previous city: the first timed leg of the day.
              leave: (() => {
                const l = day.legs.find((x) => departLabel(x.departTime));
                return l ? `${shortDate(day.date).split(",")[0]} ${departLabel(l.departTime)}` : undefined;
              })(),
            }
          : undefined,
    });
  }
  for (const stay of stays) {
    const photoDay = trip.days.find((d) => d.dayNumber === PHOTO_DAY[stay.city]) ?? stay.days[0];
    stay.photo = photoDay.heroImage?.url;
  }
  return stays;
}

/** Start point photo (Phoenix) when one exists. */
export function startPhoto(): string | undefined {
  const phoenix = places.find((p) => p.id === "phoenix");
  return photos.find((p) => p.placeId === phoenix?.id)?.url ?? undefined;
}

/** "Sat Dec 26" */
export function shortDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
