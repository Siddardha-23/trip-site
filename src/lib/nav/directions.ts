// Deep links that open turn-by-turn directions FROM THE PHONE'S CURRENT
// LOCATION. Neither link needs an API key or a permission prompt: omitting the
// origin/source makes Google Maps and Apple Maps start from the device.
//   Google: https://developers.google.com/maps/documentation/urls/get-started
//   Apple:  https://developer.apple.com/documentation/mapkit/unified-map-urls
import type { Place, TravelMode } from "@/lib/types";

export type MapsTarget = Pick<Place, "name" | "lat" | "lng"> &
  Partial<Pick<Place, "address" | "googlePlaceId" | "city">>;

/** The destination text both apps geocode best: the address, else name + city. */
function destinationText(target: MapsTarget): string {
  if (target.address) {
    return target.address.toLowerCase().startsWith(target.name.toLowerCase())
      ? target.address
      : `${target.name}, ${target.address}`;
  }
  if (target.city) return `${target.name}, ${target.city}`;
  if (target.lat != null && target.lng != null) return `${target.lat},${target.lng}`;
  return target.name;
}

export function googleDirectionsUrl(target: MapsTarget, mode: TravelMode = "driving"): string {
  const params = new URLSearchParams({
    api: "1",
    destination: destinationText(target),
    travelmode: mode,
  });
  if (target.googlePlaceId) params.set("destination_place_id", target.googlePlaceId);
  if (mode === "driving") params.set("dir_action", "navigate");
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

const APPLE_FLAG: Record<TravelMode, string> = { driving: "d", walking: "w", transit: "r" };

/**
 * Apple Maps directions. iOS 18.4+ understands the unified /directions URL;
 * older iPhones get the legacy ?daddr= form. An address string is passed, not
 * raw coordinates (a daddr regression with coordinates is reported).
 */
export function appleDirectionsUrl(
  target: MapsTarget,
  mode: TravelMode = "driving",
  unified = true,
): string {
  const destination = destinationText(target);
  if (unified) {
    const params = new URLSearchParams({ destination, mode });
    return `https://maps.apple.com/directions?${params.toString()}`;
  }
  const params = new URLSearchParams({ daddr: destination, dirflg: APPLE_FLAG[mode] });
  return `https://maps.apple.com/?${params.toString()}`;
}

/** iOS version from the user agent, or null when not an Apple mobile device. */
export function iosVersion(userAgent: string): number | null {
  const isIOS = /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && /Mobile/.test(userAgent));
  if (!isIOS) return null;
  const match = userAgent.match(/OS (\d+)_(\d+)/) ?? userAgent.match(/Version\/(\d+)\.(\d+)/);
  if (!match) return 0;
  return Number(match[1]) + Number(match[2]) / 10;
}

export const MODE_LABEL: Record<TravelMode, string> = {
  driving: "Drive",
  walking: "Walk",
  transit: "Transit",
};
