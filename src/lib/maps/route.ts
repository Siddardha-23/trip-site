// Route geometry for the map. The coordinates below are fixed geographic
// locations of the named overnight bases / anchor landmarks from the seed
// itinerary (Phoenix, Yuma, Imperial Sand Dunes, San Diego, Laguna Beach on the
// PCH, Los Angeles, San Francisco). They are public place coordinates used only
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
 * Ordered anchor points of the route. Phoenix is the start, Yuma and the
 * Imperial Sand Dunes anchor the Day 1 I-8 stops, San Diego is the first
 * overnight base, Laguna Beach anchors the scenic PCH leg into Los Angeles, and
 * San Francisco is the finish, matching the itinerary's named stops.
 */
export const ROUTE_POINTS: RoutePoint[] = [
  { id: "phoenix", label: "Phoenix", lat: 33.4484, lng: -112.074 },
  { id: "yuma", label: "Yuma", lat: 32.7253, lng: -114.6244 },
  { id: "imperial-dunes", label: "Imperial Sand Dunes", lat: 32.9732, lng: -115.1731 },
  { id: "san-diego", label: "San Diego", lat: 32.7157, lng: -117.1611 },
  { id: "laguna-beach", label: "Laguna Beach · PCH", lat: 33.5422, lng: -117.7831 },
  { id: "los-angeles", label: "Los Angeles · Griffith Observatory", lat: 34.1184, lng: -118.3004 },
  { id: "san-francisco", label: "San Francisco", lat: 37.7749, lng: -122.4194 },
];

/** Geographic center used to frame the default map view. */
export const ROUTE_CENTER: LatLng = { lat: 34.5, lng: -116.0 };

/** One leg of the overview route (pairing consecutive anchor points). */
export interface RouteSegment {
  from: RoutePoint;
  to: RoutePoint;
}

/** Consecutive anchor-point pairs, in travel order. */
export const ROUTE_SEGMENTS: RouteSegment[] = ROUTE_POINTS.slice(0, -1).map(
  (from, i) => ({ from, to: ROUTE_POINTS[i + 1] }),
);
