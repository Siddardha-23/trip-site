// Where the drives sit inside a day, so the plan can say "Leave San Diego →
// LA · ~12:50pm" at the right point between stops. Plain data module: safe on
// the server and the client.
import { trip } from "@/lib/seed/trip-seed";
import type { Day, RouteLeg } from "@/lib/types";

/** "~12:50pm", "9:15am", "6:00am CA (7:00am AZ)" → minutes after midnight. */
export function departMinutes(departTime: string | undefined): number | null {
  if (!departTime) return null;
  const m = departTime.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  return h * 60 + Number(m[2]);
}

/** The clock part of a depart time: "~12:50pm" from "~12:50pm", "6:00am" from "6:00am CA (7:00am AZ)". */
export function departLabel(departTime: string | undefined): string | null {
  if (!departTime) return null;
  const m = departTime.match(/~?\s*\d{1,2}:\d{2}\s*(am|pm)/i);
  return m ? m[0].replace(/\s+/g, "") : departTime;
}

/** "San Diego (La Jolla)" → "San Diego"; "Griffith Observatory, LA" stays. */
export function shortPlace(name: string): string {
  return name.replace(/\s*\(.*\)\s*$/, "").trim();
}

export interface PlacedLeg {
  leg: RouteLeg;
  /** Show the leg right after this stop; null means before the first stop. */
  afterStopId: string | null;
  /** First drive of a day that starts somewhere we slept: check out first. */
  checkOut: boolean;
  /** This drive moves the group to a new overnight city. */
  moving: boolean;
}

/**
 * Put each timed leg after the last stop that starts at or before its depart
 * time. Legs with no time are left out (the stop list already covers them).
 */
export function placeLegs(day: Day): PlacedLeg[] {
  const prev = trip.days.find((d) => d.dayNumber === day.dayNumber - 1);
  const moving = !!prev?.overnight && prev.overnight !== day.overnight;
  const out: PlacedLeg[] = [];
  day.legs.forEach((leg, i) => {
    const mins = departMinutes(leg.departTime);
    if (mins == null) return;
    let afterStopId: string | null = null;
    for (const stop of day.stops) {
      const at = stop.at ? Number(stop.at.slice(0, 2)) * 60 + Number(stop.at.slice(3, 5)) : null;
      if (at != null && at <= mins) afterStopId = stop.id;
    }
    out.push({ leg, afterStopId, checkOut: i === 0 && afterStopId === null && !!prev?.overnight, moving });
  });
  return out;
}

/** The leg that leaves today's start city (the first timed one), if any. */
export function departureLeg(day: Day): PlacedLeg | null {
  return placeLegs(day)[0] ?? null;
}

/** Google Maps driving directions to a leg's destination name. */
export function legDirectionsUrl(leg: RouteLeg): string {
  const params = new URLSearchParams({ api: "1", destination: leg.to, travelmode: "driving", dir_action: "navigate" });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
