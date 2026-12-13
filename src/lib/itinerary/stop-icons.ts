// Visual-first icon vocabulary for the itinerary. Each Stop.kind maps to a
// stroke-only SVG path on a 0 0 24 24 viewBox, matching the NavIcon / StatTiles
// stroke style (fill none, stroke currentColor, 1.75 width, round caps). Plain
// data module — no "use client", no DOM — so server components can import it.
import type { StopKind } from "@/lib/types";

/** A single stop-kind icon: its path and a short human label. */
export interface StopKindIcon {
  /** SVG path(s) on a 0 0 24 24 viewBox. */
  path: string;
  /** Short label for the kind (used in badges / aria text). */
  label: string;
}

/** Stroke-only icon + label per Stop.kind. */
export const STOP_KIND_ICONS: Record<StopKind, StopKindIcon> = {
  // Fork + knife.
  meal: {
    path: "M4 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M6 12v9M17 3c-1.5 0-2.5 2-2.5 5s1 4 2.5 4 2.5-1 2.5-4-1-5-2.5-5Zm0 13v5",
    label: "Meal",
  },
  // Camera (viewpoint / sightseeing).
  sightseeing: {
    path: "M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Zm9 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
    label: "Sight",
  },
  // Compass (activity / exploring).
  activity: {
    path: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.5 6.5-2 5-5 2 2-5 5-2Z",
    label: "Activity",
  },
  // Bed / key (check-in / lodging).
  checkin: {
    path: "M3 18v-6a2 2 0 0 1 2-2h9a4 4 0 0 1 4 4v4M3 14h18M3 10V7M21 18v-2",
    label: "Check-in",
  },
  // Arrow leaving a dock (departure).
  departure: {
    path: "M4 12h12M12 8l4 4-4 4M4 4v16",
    label: "Depart",
  },
  // "P" sign (where the van is parked).
  parking: {
    path: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM9 17V7h4a3 3 0 0 1 0 6H9",
    label: "Parking",
  },
  // Sparkle / star (flexible / optional).
  flex: {
    path: "M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5",
    label: "Flex",
  },
};

/** Resolve the icon set for a Stop.kind (always defined; typed exhaustive). */
export function getStopKindIcon(kind: StopKind): StopKindIcon {
  return STOP_KIND_ICONS[kind];
}

/** Car / route icon for drive bands (0 0 24 24 viewBox, same stroke style). */
export const DRIVE_ICON =
  "M5 17a2 2 0 1 0 0 .01M19 17a2 2 0 1 0 0 .01M3 17h-.5v-4l2-5h11l3 4h2a1 1 0 0 1 1 1v4H21M7 17h10";
