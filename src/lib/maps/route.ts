// Route geometry for the map. The coordinates below are fixed geographic
// locations of the overnight bases on the Dec 26 2026 plan (all booked):
// Phoenix (start), San Diego / Miramar (night 1), Rosemead in LA (nights 2-3),
// Atascadero (night 4) and San Bruno by SFO (nights 5-6). They are public place coordinates used only
// to draw the overview polyline and position the car marker; they are NOT trip
// figures (mileage / drive-time) — those stay in the seed.

export interface LatLng {
  lat: number;
  lng: number;
}

/** A point along the overview route, tied back to a seed place where one exists. */
export interface RoutePoint extends LatLng {
  /** Stable key (matches a seed place id where applicable). */
  id: string;
  label: string;
}

/**
 * Ordered anchor points of the route, one per overnight base. The straight
 * Atascadero -> San Bruno segment stands in for the Big Sur / Hwy 1 day (or
 * the US-101 fallback); it is an overview line, not a road path.
 */
export const ROUTE_POINTS: RoutePoint[] = [
  { id: "phoenix", label: "Phoenix", lat: 33.4484, lng: -112.074 },
  { id: "la-quinta-miramar", label: "San Diego · Miramar", lat: 32.9504, lng: -117.1064 },
  { id: "rosemead-motel", label: "Los Angeles · Rosemead", lat: 34.0594, lng: -118.0907 },
  { id: "fairfield-atascadero", label: "Atascadero", lat: 35.5011, lng: -120.6867 },
  { id: "hotel-aluxor-sfo", label: "San Francisco · San Bruno", lat: 37.6234, lng: -122.4125 },
];

/** Geographic center used to frame the default map view. */
export const ROUTE_CENTER: LatLng = { lat: 35.3, lng: -117.3 };

/** One leg of the overview route (pairing consecutive anchor points). */
export interface RouteSegment {
  from: RoutePoint;
  to: RoutePoint;
}

/** Consecutive anchor-point pairs, in travel order. */
export const ROUTE_SEGMENTS: RouteSegment[] = ROUTE_POINTS.slice(0, -1).map(
  (from, i) => ({ from, to: ROUTE_POINTS[i + 1] }),
);
