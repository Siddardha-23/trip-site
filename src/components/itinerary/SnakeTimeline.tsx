"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { daySummary } from "@/lib/itinerary/day-summary";
import { DRIVE_ICON, getStopKindIcon } from "@/lib/itinerary/stop-icons";
import { getDirectionsUrl, getStopImage } from "@/lib/itinerary/stop-media";
import { places } from "@/lib/seed/trip-seed";
import type { Day, RouteLeg, Stop } from "@/lib/types";

/**
 * The day's primary visual spine: a vertical SNAKING SVG route that winds side
 * to side down a rail, with one node per stop sitting ON the path. The path
 * draws itself on load (stroke-dasharray, reusing the dashboard route-draw
 * keyframe) and degrades to a static drawn route under prefers-reduced-motion.
 * Each node is an anchor to its stop card, so following the snake top-to-bottom
 * "navigates" the day.
 *
 * To the right of the rail sits a stack of scannable CHIP CARDS — icon + short
 * name + chips only on the surface. All prose (stop description, fees,
 * "unverified" flags, drive notes) is tucked behind native <details> expanders
 * so the surface stays clean but every fact stays reachable. Each stop shows a
 * real verified image when one matches its place, else a themed icon tile.
 *
 * Client component (it measures node positions to draw the path), but it holds
 * no app state and reads only presentational seed-derived data.
 */

const RAIL_W = 56; // px, the snake rail column width
const AMP = 16; // px, horizontal swing of the snake from the rail centre
const NODE_R = 15; // px, node circle radius

export function SnakeTimeline({ day }: { day: Day }) {
  const { stops, legs } = day;
  const summary = daySummary(day);

  const containerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pathRef = useRef<SVGPathElement>(null);

  // Measured geometry: each node's centre Y (within the rail SVG) and the
  // snake path's total length for the draw animation.
  const [nodeYs, setNodeYs] = useState<number[]>([]);
  const [height, setHeight] = useState(0);
  const [pathLen, setPathLen] = useState(0);

  // Node X alternates left/right of the rail centre to make the snake wind.
  const cx = RAIL_W / 2;
  const nodeX = (i: number) => cx + (i % 2 === 0 ? -AMP : AMP);

  const measure = () => {
    const container = containerRef.current;
    if (!container) return;
    const top = container.getBoundingClientRect().top;
    const ys = nodeRefs.current.map((el) => {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return r.top - top + r.height / 2;
    });
    setNodeYs(ys);
    setHeight(container.offsetHeight);
  };

  // Measure on mount and whenever the layout can change (expanders, resize).
  useLayoutEffect(() => {
    measure();
  }, [stops.length]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Re-measure after the path exists so the draw length is correct.
  useEffect(() => {
    if (pathRef.current) setPathLen(pathRef.current.getTotalLength());
  }, [nodeYs, height]);

  // Build a smooth winding path through the node centres using quadratic
  // curves that bulge toward the swing side between each pair of nodes.
  const d = buildSnakePath(nodeYs, nodeX, cx);

  if (stops.length === 0) {
    return (
      <div className="rounded-2xl border border-[color:var(--border)] bg-surface p-5 text-sm text-muted shadow-sm">
        No stops planned for this day yet.
      </div>
    );
  }

  // Map each drive leg to the stop gap it connects (same loose matching as the
  // old timeline), so the drive chip shows between the right two stops.
  const overlayByIndex = mapLegsToGaps(stops, legs);
  const unmatchedLegs = legs.filter(
    (leg) => ![...overlayByIndex.values()].some((l) => l.id === leg.id),
  );
  const useFallbackBand = legs.length > 0 && overlayByIndex.size === 0;

  return (
    <div className="flex flex-col gap-3">
      {/* At-a-glance day chips so the summary reads without scrolling cards. */}
      <div className="flex flex-wrap items-center gap-2">
        {legs.length > 0 ? (
          <>
            <RailChip icon={ICONS.clock}>{summary.driveLabel}</RailChip>
            <RailChip icon={DRIVE_ICON}>{summary.totalMiles} mi</RailChip>
          </>
        ) : (
          <RailChip icon={ICONS.pin}>City day</RailChip>
        )}
        <RailChip icon={ICONS.pin}>{summary.overnightLabel}</RailChip>
        <RailChip icon={ICONS.flag}>
          {summary.stopCount} {summary.stopCount === 1 ? "stop" : "stops"}
        </RailChip>
      </div>

      {useFallbackBand ? <DriveBand legs={legs} /> : null}

      <div ref={containerRef} className="relative flex gap-3">
        {/* The snaking rail. Absolutely-sized SVG spanning the card stack. */}
        <div
          className="relative shrink-0"
          style={{ width: RAIL_W }}
          aria-hidden
        >
          {height > 0 && nodeYs.length === stops.length ? (
            <svg
              viewBox={`0 0 ${RAIL_W} ${height}`}
              width={RAIL_W}
              height={height}
              className="absolute inset-0"
              preserveAspectRatio="none"
            >
              {/* Faint full path so the winding shape reads before it draws. */}
              <path
                d={d}
                fill="none"
                stroke="color-mix(in srgb, var(--day-accent) 22%, transparent)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* The animated drawing line. */}
              <path
                ref={pathRef}
                d={d}
                fill="none"
                stroke="var(--day-accent)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="snake-path-animate"
                style={{ ["--snake-len" as string]: pathLen }}
              />
            </svg>
          ) : null}
        </div>

        {/* The stop chip cards. */}
        <ol className="flex min-w-0 flex-1 flex-col gap-3">
          {stops.map((stop, i) => (
            <li
              key={stop.id}
              id={`stop-${stop.id}`}
              className="flex scroll-mt-20 flex-col gap-2"
            >
              <div className="relative flex gap-3">
                {/* Node anchored to this card, positioned over the rail. */}
                <StopNodeAnchor
                  stop={stop}
                  index={i}
                  nodeRef={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  x={nodeX(i)}
                  delay={0.25 + i * 0.18}
                />
                <StopChipCard stop={stop} />
              </div>
              {overlayByIndex.has(i) ? (
                <DriveOverlay leg={overlayByIndex.get(i)!} />
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      {!useFallbackBand && unmatchedLegs.length > 0 ? (
        <DriveBand legs={unmatchedLegs} heading="Other driving this day" />
      ) : null}
    </div>
  );
}

/** The node that sits on the snake, left of a card, anchoring to it. */
function StopNodeAnchor({
  stop,
  index,
  nodeRef,
  x,
  delay,
}: {
  stop: Stop;
  index: number;
  nodeRef: (el: HTMLAnchorElement | null) => void;
  x: number;
  delay: number;
}) {
  const { path, label } = getStopKindIcon(stop.kind);
  return (
    <div
      className="relative shrink-0"
      style={{ width: RAIL_W, minWidth: RAIL_W }}
    >
      <a
        ref={nodeRef}
        href={`#stop-${stop.id}`}
        title={`${index + 1}. ${label}: ${stop.name}`}
        aria-label={`Stop ${index + 1}: ${stop.name}`}
        className="snake-node-animate absolute top-1 flex -translate-x-1/2 items-center justify-center rounded-full bg-surface text-[color:var(--day-accent)] shadow-sm ring-2 ring-[color:var(--day-accent)] transition-transform hover:scale-110 focus:outline-none focus-visible:ring-4"
        style={{
          left: x,
          width: NODE_R * 2,
          height: NODE_R * 2,
          animationDelay: `${delay}s`,
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
          aria-hidden
        >
          <path d={path} />
        </svg>
      </a>
    </div>
  );
}

/** A scannable stop card: image-or-icon tile + name + chips; prose in details. */
function StopChipCard({ stop }: { stop: Stop }) {
  const { path, label } = getStopKindIcon(stop.kind);
  const image = getStopImage(stop);
  const directionsUrl = getDirectionsUrl(stop);
  const howToReach = reachHint(stop);

  return (
    <div className="flex min-w-0 flex-1 gap-3 rounded-2xl border border-[color:var(--border)] bg-surface p-3 shadow-sm">
      {/* Image, or a themed icon tile when no verified image matches. */}
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl sm:h-20 sm:w-20">
        {image ? (
          <Image
            src={image.url}
            alt={stop.name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <div className="snake-tile flex h-full w-full items-center justify-center text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
              aria-hidden
            >
              <path d={path} />
            </svg>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[color:var(--day-accent)]">
              {label}
            </span>
            <span className="truncate font-semibold text-ink-900">
              {stop.name}
            </span>
          </div>
          {stop.time ? (
            <time className="shrink-0 whitespace-nowrap rounded-full bg-[color:var(--day-accent)]/10 px-2 py-0.5 text-xs font-medium text-[color:var(--day-accent)]">
              {stop.time}
            </time>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {directionsUrl ? (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[color:var(--day-accent)]/10 px-2.5 py-1 text-xs font-medium text-[color:var(--day-accent)] hover:bg-[color:var(--day-accent)]/20"
            >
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
                <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
              </svg>
              Get directions
            </a>
          ) : null}
        </div>

        {howToReach || stop.description ? (
          <details className="group">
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
            {howToReach ? (
              <p className="mt-2 text-xs font-medium text-[color:var(--day-accent)]">
                How to reach: {howToReach}
              </p>
            ) : null}
            {stop.description ? (
              <p className="mt-1.5 text-sm leading-relaxed text-ink-800">
                {stop.description}
              </p>
            ) : null}
          </details>
        ) : null}
      </div>
    </div>
  );
}

/** Inline drive chip between two consecutive stops; notes behind a details. */
function DriveOverlay({ leg }: { leg: RouteLeg }) {
  return (
    <div className="day-drive-band ml-[56px] flex flex-col gap-1 rounded-xl px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium text-ink-800">
          <Glyph path={DRIVE_ICON} />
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

/** Fallback drive band when stop-to-leg mapping is ambiguous. */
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
        <Glyph path={DRIVE_ICON} />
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

/** A compact icon + value chip for the day summary row. */
function RailChip({
  icon,
  children,
}: {
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--day-accent)]/10 px-2.5 py-1 text-xs font-medium text-[color:var(--day-accent)]">
      <Glyph path={icon} />
      {children}
    </span>
  );
}

function Glyph({ path }: { path: string }) {
  return (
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
      <path d={path} />
    </svg>
  );
}

const ICONS = {
  clock: "M12 7v5l3 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
  pin: "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
  flag: "M4 21V4M4 4h11l-2 4 2 4H4",
};

/**
 * A short "how to reach" hint pulled from the stop's description when it
 * mentions transit/parking — surfaced inside the expander so the surface stays
 * clean but the practical note is reachable.
 */
function reachHint(stop: Stop): string | null {
  const text = stop.description ?? "";
  const lower = text.toLowerCase();
  if (/dash shuttle|dash \(/i.test(text)) return "DASH Observatory shuttle";
  if (/\bmuni\b/i.test(text)) return "Muni or on foot — do not move the car";
  if (/free greek theatre lot/i.test(text)) return "Free Greek Theatre lot (non-event days)";
  if (lower.includes("parking")) {
    if (lower.includes("free")) return "Free parking nearby — arrive early";
    return "Paid / limited parking — arrive early";
  }
  return null;
}

/** Loose match between a leg endpoint and a stop's place/name. */
function stopPlaceName(stop: Stop): string {
  if (stop.placeId) {
    const place = places.find((p) => p.id === stop.placeId);
    if (place) return place.name;
  }
  return stop.name;
}

function labelMatches(legEndpoint: string, stopLabel: string): boolean {
  const a = legEndpoint.toLowerCase();
  const b = stopLabel.toLowerCase();
  return a.includes(b) || b.includes(a);
}

function mapLegsToGaps(stops: Stop[], legs: RouteLeg[]): Map<number, RouteLeg> {
  const used = new Set<string>();
  const byIndex = new Map<number, RouteLeg>();
  for (let i = 0; i < stops.length - 1; i += 1) {
    const from = stopPlaceName(stops[i]);
    const to = stopPlaceName(stops[i + 1]);
    const match = legs.find(
      (leg) =>
        !used.has(leg.id) &&
        labelMatches(leg.from, from) &&
        labelMatches(leg.to, to),
    );
    if (match) {
      byIndex.set(i, match);
      used.add(match.id);
    }
  }
  return byIndex;
}

/**
 * A smooth winding path through node centres. Each segment is a quadratic
 * curve whose control point bulges toward the mid swing side, giving the rail
 * a continuous S-shaped snake rather than a zigzag of straight lines.
 */
function buildSnakePath(
  ys: number[],
  nodeX: (i: number) => number,
  cx: number,
): string {
  if (ys.length === 0) return "";
  if (ys.length === 1) return `M ${nodeX(0)} ${ys[0]}`;

  let d = `M ${nodeX(0)} ${ys[0]}`;
  for (let i = 1; i < ys.length; i += 1) {
    const x0 = nodeX(i - 1);
    const y0 = ys[i - 1];
    const x1 = nodeX(i);
    const y1 = ys[i];
    const midY = (y0 + y1) / 2;
    // Control point swings to the opposite side of the rail centre so the
    // curve bows outward between the two nodes.
    const ctrlX = cx + (x0 < cx ? -(cx - x0) : cx - x0) * -1.1;
    d += ` Q ${ctrlX} ${midY} ${x1} ${y1}`;
  }
  return d;
}
