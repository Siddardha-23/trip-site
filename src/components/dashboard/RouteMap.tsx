"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ROUTE_POINTS } from "@/lib/maps/route";

/**
 * Animated SVG route map: the signature dashboard visual. The line draws itself
 * from Phoenix to San Francisco, each stop dot pops in along the way, and a car
 * glyph travels the route once. Pure SVG + CSS — no map tiles, no API key, no
 * dependencies, and it degrades to a static drawn route under reduced-motion.
 *
 * Coordinates come straight from ROUTE_POINTS (the same anchors the Map page
 * uses), projected into the viewBox with a simple equirectangular transform.
 * That keeps the shape faithful to the real geography without a projection lib.
 */

const VIEW_W = 360;
const VIEW_H = 260;
const PAD = 34;

/** Which route-point ids are overnight bases (get a bigger dot + a label). */
const BASE_IDS = new Set([
  "phoenix",
  "la-quinta-miramar",
  "rosemead-motel",
  "fairfield-atascadero",
  "hotel-aluxor-sfo",
]);

/** Day number for the base route points, for deep-linking into the itinerary. */
const BASE_DAY: Record<string, number> = {
  "la-quinta-miramar": 1,
  "rosemead-motel": 2,
  "fairfield-atascadero": 4,
  "hotel-aluxor-sfo": 5,
};

interface Projected {
  id: string;
  label: string;
  x: number;
  y: number;
  isBase: boolean;
}

function project(): Projected[] {
  const lats = ROUTE_POINTS.map((p) => p.lat);
  const lngs = ROUTE_POINTS.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const spanLng = maxLng - minLng || 1;
  const spanLat = maxLat - minLat || 1;

  return ROUTE_POINTS.map((p) => {
    const x = PAD + ((p.lng - minLng) / spanLng) * (VIEW_W - 2 * PAD);
    // Latitude grows upward, so invert for screen space.
    const y = PAD + ((maxLat - p.lat) / spanLat) * (VIEW_H - 2 * PAD);
    return {
      id: p.id,
      label: p.label,
      x,
      y,
      isBase: BASE_IDS.has(p.id),
    };
  });
}

function buildPath(points: Projected[]): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  return (
    `M ${first.x} ${first.y} ` +
    rest.map((p) => `L ${p.x} ${p.y}`).join(" ")
  );
}

export function RouteMap() {
  const points = project();
  const d = buildPath(points);

  const pathRef = useRef<SVGPathElement>(null);
  const [routeLen, setRouteLen] = useState<number>(600);

  useEffect(() => {
    if (pathRef.current) {
      setRouteLen(pathRef.current.getTotalLength());
    }
  }, [d]);

  return (
    <figure className="relative w-full">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Route map from Phoenix to San Francisco with every overnight stop"
      >
        {/* Faint full route underneath, so the shape reads before it draws. */}
        <path
          d={d}
          fill="none"
          stroke="var(--color-sand-200)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* The animated drawing line. */}
        <path
          ref={pathRef}
          d={d}
          fill="none"
          stroke="var(--color-ember-500)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="route-line-animate"
          style={{ ["--route-len" as string]: routeLen }}
        />

        {/* Stop dots, staggered to pop as the line passes them. */}
        {points.map((p, i) => {
          const delay = 0.2 + (i / (points.length - 1)) * 2.0;
          return (
            <g key={p.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={p.isBase ? 5 : 3.5}
                fill={p.isBase ? "var(--color-ember-500)" : "var(--surface)"}
                stroke="var(--color-ember-500)"
                strokeWidth={2}
                className="route-stop-animate"
                style={{ animationDelay: `${delay}s` }}
              />
            </g>
          );
        })}

        {/* Car glyph travelling the route. */}
        <g
          className="route-car-animate"
          style={{ ["--route-path" as string]: `path("${d}")` }}
        >
          <circle r={6} fill="var(--color-clay-700)" />
          <circle r={2.5} fill="var(--color-glow-300)" />
        </g>
      </svg>

      {/* Labels for the overnight bases, positioned over the SVG. */}
      <figcaption className="pointer-events-none absolute inset-0">
        {points
          .filter((p) => p.isBase)
          .map((p) => {
            const dayNum = BASE_DAY[p.id];
            const left = `${(p.x / VIEW_W) * 100}%`;
            const top = `${(p.y / VIEW_H) * 100}%`;
            const label = p.label.split(" · ")[0];
            const content = (
              <span className="route-map-label whitespace-nowrap rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-semibold text-ink-900 shadow-sm ring-1 ring-[color:var(--border)]">
                {label}
              </span>
            );
            return (
              <span
                key={p.id}
                className="pointer-events-auto absolute -translate-x-1/2 translate-y-2"
                style={{ left, top }}
              >
                {dayNum ? (
                  <Link href={`/itinerary/${dayNum}`}>{content}</Link>
                ) : (
                  content
                )}
              </span>
            );
          })}
      </figcaption>
    </figure>
  );
}
