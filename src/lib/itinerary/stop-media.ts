// Presentation-only media + "get directions" helpers for itinerary stops.
//
// Images: a component-level lookup so the seed data in trip-seed.ts stays
// unchanged. We REUSE the already-verified, freely-licensed Wikimedia Commons
// URLs the app already ships in `photos[]` (and day `heroImage`), keyed by the
// stop's placeId. Only stops whose place has a genuinely matching verified
// image get a photo; everything else falls back to a themed icon tile (handled
// in the component). No image URL is invented here.
//
// Directions: derive a Google Maps directions URL from the stop's geocoded
// Place (lat/lng) when available, else from the place name + city string. Plain
// data module (no "use client", no DOM) so server components can import it.
import { photos, places } from "@/lib/seed/trip-seed";
import type { Stop } from "@/lib/types";

/** A resolved image for a stop: its URL and attribution/license note. */
export interface StopImage {
  url: string;
  source?: string;
}

/**
 * placeId -> verified image, built once from the shipped `photos[]`. Only
 * photos that carry a real (non-null) URL contribute, so a place with only a
 * placeholder photo (e.g. Balboa Park) correctly has no entry and renders an
 * icon tile instead. The first photo wins when a place has several.
 */
const IMAGE_BY_PLACE_ID: Record<string, StopImage> = (() => {
  const map: Record<string, StopImage> = {};
  for (const photo of photos) {
    if (!photo.placeId || !photo.url) continue;
    if (map[photo.placeId]) continue;
    map[photo.placeId] = { url: photo.url, source: photo.source };
  }
  return map;
})();

/**
 * The verified image for a stop, or null when none matches (render an icon
 * tile). Matches strictly on placeId so a photo is only ever shown for the
 * place it actually depicts — never a generic or wrong image.
 */
export function getStopImage(stop: Stop): StopImage | null {
  if (!stop.placeId) return null;
  return IMAGE_BY_PLACE_ID[stop.placeId] ?? null;
}

/**
 * A Google Maps "directions" URL for a stop. Prefers the geocoded Place
 * coordinates (destination=lat,lng); falls back to the place name + city, then
 * to the stop's own name. Returns null only if nothing usable exists (never the
 * case for the current seed). Opens in a new tab from a plain <a>.
 */
export function getDirectionsUrl(stop: Stop): string | null {
  const base = "https://www.google.com/maps/dir/?api=1&destination=";
  const place = stop.placeId
    ? places.find((p) => p.id === stop.placeId)
    : undefined;

  if (place && place.lat != null && place.lng != null) {
    return `${base}${place.lat},${place.lng}`;
  }

  const label =
    place && place.city
      ? `${place.name}, ${place.city}`
      : place?.name ?? stop.name;

  if (!label) return null;
  return `${base}${encodeURIComponent(label)}`;
}
