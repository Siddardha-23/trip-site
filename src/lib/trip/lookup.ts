// Lookups over the static seed, shared by server and client components.
import { filmySpots, places, transitGuides } from "@/lib/seed/trip-seed";
import type { FilmySpot, Place, Stop, TransitGuide, TravelMode } from "@/lib/types";

const PLACE_BY_ID = new Map(places.map((p) => [p.id, p]));
const GUIDE_BY_ID = new Map(transitGuides.map((g) => [g.id, g]));

export function placeById(id: string | undefined): Place | undefined {
  return id ? PLACE_BY_ID.get(id) : undefined;
}

export function guideById(id: string | undefined): TransitGuide | undefined {
  return id ? GUIDE_BY_ID.get(id) : undefined;
}

export function guidesByIds(ids: string[] | undefined): TransitGuide[] {
  return (ids ?? []).map((id) => GUIDE_BY_ID.get(id)).filter((g): g is TransitGuide => !!g);
}

export function filmySpotsForDay(dayId: string): FilmySpot[] {
  return filmySpots.filter((f) => f.dayId === dayId);
}

export function filmySpotsForPlace(placeId: string | undefined): FilmySpot[] {
  return placeId ? filmySpots.filter((f) => f.placeId === placeId) : [];
}

/** The mode used to reach a stop: the stop's own, else its place's, else drive. */
export function stopMode(stop: Stop): TravelMode {
  return stop.mode ?? placeById(stop.placeId)?.mode ?? "driving";
}
