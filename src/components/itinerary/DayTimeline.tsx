import { places } from "@/lib/seed/trip-seed";
import { DRIVE_ICON, getStopKindIcon } from "@/lib/itinerary/stop-icons";
import type { Day, RouteLeg, Stop } from "@/lib/types";

/** Resolve a stop's display location name (via its place, else its own name). */
function stopPlaceName(stop: Stop): string {
  if (stop.placeId) {
    const place = places.find((p) => p.id === stop.placeId);
    if (place) return place.name;
  }
  return stop.name;
}

/** Loose match between a leg endpoint label and a stop's place/name. */
function labelMatches(legEndpoint: string, stopLabel: string): boolean {
  const a = legEndpoint.toLowerCase();
  const b = stopLabel.toLowerCase();
  return a.includes(b) || b.includes(a);
}

/** Small stroke-only icon on the 0 0 24 24 viewBox (NavIcon stroke style). */
function Glyph({ path, className }: { path: string; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}

/**
 * Illustrated vertical day timeline. Each stop sits on a rail with an icon
 * chosen by its Stop.kind, a time label and name you can scan at a glance; the
 * full description (and any fees / "unverified" flags it carries) is TUCKED
 * BEHIND a native <details> expander so the surface stays clean but every fact
 * stays reachable. Drive legs between consecutive stops render as "drive bands"
 * on the rail showing miles + drive time with a car icon.
 *
 * Presentational, dependency-free (plain <details>, no JS) so the day page
 * stays a server component in the PPR shell. It does NOT edit stops — the
 * editable StopsLibrary island still owns add/remove.
 */
export function DayTimeline({ day }: { day: Day }) {
  const { stops, legs } = day;

  if (stops.length === 0) {
    return (
      <div className="rounded-2xl border border-[color:var(--border)] bg-surface p-5 text-sm text-muted shadow-sm">
        No stops planned for this day yet.
      </div>
    );
  }

  // Try to place each leg inline between the consecutive stops it connects.
  const usedLegs = new Set<string>();
  const overlayByIndex = new Map<number, RouteLeg>();

  for (let i = 0; i < stops.length - 1; i += 1) {
    const fromLabel = stopPlaceName(stops[i]);
    const toLabel = stopPlaceName(stops[i + 1]);
    const match = legs.find(
      (leg) =>
        !usedLegs.has(leg.id) &&
        labelMatches(leg.from, fromLabel) &&
        labelMatches(leg.to, toLabel),
    );
    if (match) {
      overlayByIndex.set(i, match);
      usedLegs.add(match.id);
    }
  }

  const unmatchedLegs = legs.filter((leg) => !usedLegs.has(leg.id));
  // If NO leg mapped to a stop gap, fall back to a single drive band listing
  // all the day's legs (ambiguous mapping) rather than inventing placement.
  const useFallbackBand = legs.length > 0 && overlayByIndex.size === 0;

  return (
    <div className="flex flex-col gap-3">
      {useFallbackBand ? <DriveBand legs={legs} /> : null}

      <ol className="relative flex flex-col">
        {stops.map((stop, i) => (
          <li key={stop.id} className="relative flex gap-4 pb-3 last:pb-0">
            {/* The rail: icon node + connecting line to the next stop. */}
            <div className="relative flex flex-col items-center">
              <StopNode stop={stop} />
              {i < stops.length - 1 ? (
                <span
                  className="mt-1 w-px flex-1 bg-[color:var(--day-accent)]/25"
                  aria-hidden
                />
              ) : null}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2 pb-1">
              <StopItem stop={stop} />
              {overlayByIndex.has(i) ? (
                <DriveOverlay leg={overlayByIndex.get(i)!} />
              ) : null}
            </div>
          </li>
        ))}
      </ol>

      {!useFallbackBand && unmatchedLegs.length > 0 ? (
        <DriveBand legs={unmatchedLegs} heading="Other driving this day" />
      ) : null}
    </div>
  );
}

/** The circular timeline node carrying the stop-kind icon. */
function StopNode({ stop }: { stop: Stop }) {
  const { path, label } = getStopKindIcon(stop.kind);
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--day-accent)]/12 text-[color:var(--day-accent)] ring-1 ring-[color:var(--day-accent)]/30"
      title={label}
    >
      <Glyph path={path} className="h-[18px] w-[18px]" />
    </span>
  );
}

/**
 * One stop: name + time scan at a glance; the description (with its fees /
 * "unverified" notes) sits behind a <details> expander so facts stay reachable
 * without crowding the surface.
 */
function StopItem({ stop }: { stop: Stop }) {
  const { label } = getStopKindIcon(stop.kind);
  return (
    <div className="rounded-2xl border border-[color:var(--border)] bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-[color:var(--day-accent)]">
            {label}
          </span>
          <span className="font-semibold text-ink-900">{stop.name}</span>
        </div>
        {stop.time ? (
          <time className="shrink-0 text-sm font-medium text-[color:var(--day-accent)]">
            {stop.time}
          </time>
        ) : null}
      </div>
      {stop.description ? (
        <details className="group mt-2">
          <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-muted hover:text-ink-800">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 transition-transform group-open:rotate-90"
              aria-hidden
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
            Details
          </summary>
          <p className="mt-2 text-sm leading-relaxed text-ink-800">
            {stop.description}
          </p>
        </details>
      ) : null}
    </div>
  );
}

/** Drive band shown inline between two consecutive stops, on the rail. */
function DriveOverlay({ leg }: { leg: RouteLeg }) {
  return (
    <div className="day-drive-band flex flex-col gap-1 rounded-xl px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium text-ink-800">
          <Glyph path={DRIVE_ICON} className="h-4 w-4 text-[color:var(--day-accent)]" />
          {leg.from} → {leg.to}
        </span>
        <span className="text-sm text-muted">
          {leg.miles} mi · {leg.driveTime}
          {leg.departTime ? ` · depart ${leg.departTime}` : ""}
        </span>
      </div>
      {leg.notes ? (
        <details className="group">
          <summary className="cursor-pointer list-none text-xs font-medium text-muted hover:text-ink-800">
            Drive notes
          </summary>
          <p className="mt-1 text-xs leading-relaxed text-muted">{leg.notes}</p>
        </details>
      ) : null}
    </div>
  );
}

/** Fallback drive band listing legs when stop-to-leg mapping is ambiguous. */
function DriveBand({
  legs,
  heading = "Driving this day",
}: {
  legs: RouteLeg[];
  heading?: string;
}) {
  return (
    <div className="day-drive-band flex flex-col gap-2 rounded-xl px-4 py-3">
      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-800">
        <Glyph path={DRIVE_ICON} className="h-4 w-4 text-[color:var(--day-accent)]" />
        {heading}
      </span>
      {legs.map((leg) => (
        <div key={leg.id} className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink-900">
              {leg.from} → {leg.to}
            </span>
            <span className="text-sm text-muted">
              {leg.miles} mi · {leg.driveTime}
              {leg.departTime ? ` · depart ${leg.departTime}` : ""}
            </span>
          </div>
          {leg.notes ? (
            <details className="group">
              <summary className="cursor-pointer list-none text-xs font-medium text-muted hover:text-ink-800">
                Drive notes
              </summary>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {leg.notes}
              </p>
            </details>
          ) : null}
        </div>
      ))}
    </div>
  );
}
