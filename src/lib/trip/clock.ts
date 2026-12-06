// Trip clock: everything is evaluated in Pacific time, where the whole trip
// happens. `?now=2026-12-28T10:00` (Pacific) overrides the clock so the Today
// view can be checked before the trip.
import type { Day, Stop, Trip } from "@/lib/types";

export const TRIP_TZ = "America/Los_Angeles";

export interface PacificNow {
  /** YYYY-MM-DD in Pacific time. */
  date: string;
  /** Minutes since Pacific midnight. */
  minutes: number;
  /** The underlying instant. */
  instant: Date;
}

const partsFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TRIP_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function toPacific(instant: Date): PacificNow {
  const parts = Object.fromEntries(partsFmt.formatToParts(instant).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
    instant,
  };
}

/** Reads the ?now= override (Pacific wall time) when present. Client only. */
export function readNowOverride(search: string): PacificNow | null {
  const raw = new URLSearchParams(search).get("now");
  const m = raw?.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2}))?$/);
  if (!m) return null;
  const minutes = m[2] ? Number(m[2]) * 60 + Number(m[3]) : 8 * 60;
  return { date: m[1], minutes, instant: new Date() };
}

export function hhmmToMinutes(hhmm: string | undefined): number | null {
  const m = hhmm?.match(/^(\d{1,2}):(\d{2})$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** "16:49" -> "4:49pm" */
export function formatClock(hhmm: string): string {
  const mins = hhmmToMinutes(hhmm);
  if (mins == null) return hhmm;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

/** "2h 10m" / "35m" */
export function formatDuration(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export type TripPhase =
  | { kind: "before"; daysToGo: number }
  | { kind: "during"; day: Day }
  | { kind: "after" };

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export function tripPhase(trip: Trip, now: PacificNow): TripPhase {
  if (now.date < trip.startDate) return { kind: "before", daysToGo: daysBetween(now.date, trip.startDate) };
  const day = trip.days.find((d) => d.date === now.date);
  if (day) return { kind: "during", day };
  return { kind: "after" };
}

export interface StopTiming {
  current: Stop | null;
  next: Stop | null;
  done: Stop[];
  upcoming: Stop[];
}

/** Splits a day's stops around the current Pacific time using Stop.at. */
export function stopTiming(day: Day, minutes: number): StopTiming {
  const timed = day.stops.map((stop, index) => ({ stop, index, at: hhmmToMinutes(stop.at) }));
  let current: Stop | null = null;
  let next: Stop | null = null;
  const done: Stop[] = [];
  const upcoming: Stop[] = [];
  for (let i = 0; i < timed.length; i++) {
    const { stop, at } = timed[i];
    const nextAt = timed.slice(i + 1).find((t) => t.at != null)?.at ?? null;
    const end = at == null ? null : at + (stop.durationMin ?? (nextAt != null ? nextAt - at : 60));
    if (at != null && end != null && minutes >= end) done.push(stop);
    else if (at != null && minutes >= at && !current) current = stop;
    else {
      if (!next) next = stop;
      upcoming.push(stop);
    }
  }
  return { current, next, done, upcoming };
}
