import Image from "next/image";
import Link from "next/link";
import { dayThemeVars } from "@/lib/theme/day-themes";
import { resolvePhotoUrl } from "@/lib/images/storage";
import { daySummary } from "@/lib/itinerary/day-summary";
import { DRIVE_ICON } from "@/lib/itinerary/stop-icons";
import type { Day } from "@/lib/types";

const WEEKDAY_SHORT: Record<string, string> = {
  Sunday: "Sun",
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
};

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** A compact icon + value chip overlaid on the card. */
function Chip({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm ring-1 ring-white/20">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
        aria-hidden
      >
        <path d={icon} />
      </svg>
      {children}
    </span>
  );
}

const ICONS = {
  // Clock.
  clock: "M12 7v5l3 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
  // Pin (overnight / checkout).
  pin: "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
  // Flag (stop count).
  flag: "M4 21V4M4 4h11l-2 4 2 4H4",
};

/**
 * A visual, graphics-first day card for the itinerary list. The day's hero
 * photo (or its theme gradient) fills the card behind a legibility scrim; the
 * day number, date and title sit on top, with a row of icon chips summarizing
 * the day (drive time, miles, overnight, stops). A tiny route line hints the
 * shape of the day's drive. Minimal prose — the full summary lives on the day
 * page. Server component (no cookies/headers) so the list stays in the PPR
 * static shell; the whole card links to /itinerary/[dayNumber].
 */
export function DayCard({ day, index = 0 }: { day: Day; index?: number }) {
  const summary = daySummary(day);
  const heroSrc = resolvePhotoUrl(day.heroImage?.url ?? null);
  const hasDrive = day.legs.length > 0;

  return (
    <Link
      href={`/itinerary/${day.dayNumber}`}
      className="group block focus:outline-none"
    >
      <article
        style={{ ...dayThemeVars(day.theme?.key), animationDelay: `${index * 0.06}s` }}
        className="day-card rise-in relative isolate flex min-h-44 flex-col justify-between overflow-hidden rounded-3xl p-5 shadow-sm ring-1 ring-black/5 transition-shadow group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-[color:var(--day-accent)] sm:min-h-48"
      >
        {heroSrc ? (
          <>
            <Image
              src={heroSrc}
              alt={day.theme?.name ? `${day.theme.name} — ${day.title}` : day.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="day-card-scrim absolute inset-0 -z-10" aria-hidden />
          </>
        ) : (
          <div className="day-card-gradient absolute inset-0 -z-10" aria-hidden />
        )}

        {/* Top row: day label + date, and a tiny route line. */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-white/85">
              Day {day.dayNumber} · {WEEKDAY_SHORT[day.weekday]}, {formatDate(day.date)}
            </span>
            <h2 className="mt-1 max-w-[22rem] text-lg font-semibold leading-snug text-white drop-shadow-sm">
              {day.title}
            </h2>
          </div>
          {hasDrive ? <RouteLine legCount={day.legs.length} /> : null}
        </div>

        {/* Bottom row: the icon chips — the day at a glance, no reading. */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {hasDrive ? (
            <>
              <Chip icon={ICONS.clock}>{summary.driveLabel}</Chip>
              <Chip icon={DRIVE_ICON}>{summary.totalMiles} mi</Chip>
            </>
          ) : (
            <Chip icon={ICONS.pin}>City day</Chip>
          )}
          <Chip icon={ICONS.pin}>{summary.overnightLabel}</Chip>
          <Chip icon={ICONS.flag}>
            {summary.stopCount} {summary.stopCount === 1 ? "stop" : "stops"}
          </Chip>
        </div>
      </article>
    </Link>
  );
}

/** A tiny abstract route line: a dot per leg boundary joined by a curve. */
function RouteLine({ legCount }: { legCount: number }) {
  const points = legCount + 1;
  const width = 72;
  const step = points > 1 ? width / (points - 1) : width;
  const ys = Array.from({ length: points }, (_, i) =>
    i % 2 === 0 ? 14 : 6,
  );
  const d = ys
    .map((y, i) => `${i === 0 ? "M" : "L"} ${i * step} ${y}`)
    .join(" ");

  return (
    <svg
      viewBox={`-3 0 ${width + 6} 20`}
      className="h-5 w-20 shrink-0 text-white/80"
      fill="none"
      aria-hidden
    >
      <path d={d} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      {ys.map((y, i) => (
        <circle key={i} cx={i * step} cy={y} r={i === 0 || i === points - 1 ? 3 : 2} fill="currentColor" />
      ))}
    </svg>
  );
}
