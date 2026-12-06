"use client";

import { useSyncExternalStore } from "react";
import {
  appleDirectionsUrl,
  googleDirectionsUrl,
  iosVersion,
  MODE_LABEL,
  type MapsTarget,
} from "@/lib/nav/directions";
import type { TravelMode } from "@/lib/types";

const noop = () => () => undefined;

/** iOS version on the client, null on the server / non-Apple devices. */
function useIosVersion(): number | null {
  return useSyncExternalStore(
    noop,
    () => iosVersion(navigator.userAgent),
    () => null,
  );
}

interface DirectionsButtonsProps {
  target: MapsTarget;
  mode?: TravelMode;
  /** "sign" renders white-on-green for use inside the guide sign. */
  tone?: "default" | "sign";
  className?: string;
}

/**
 * One tap to directions from wherever the phone is. Google Maps everywhere;
 * iPhones also get Apple Maps. 44px targets for use in a moving car.
 */
export function DirectionsButtons({
  target,
  mode = "driving",
  tone = "default",
  className = "",
}: DirectionsButtonsProps) {
  const ios = useIosVersion();
  const primary =
    tone === "sign"
      ? "bg-white text-ember-600 hover:bg-sand-50"
      : "bg-ember-500 text-white hover:bg-ember-600";
  const secondary =
    tone === "sign"
      ? "border border-white/70 text-white hover:bg-white/10"
      : "border border-sand-300 bg-surface text-ink-900 hover:bg-sand-100";

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a
        href={googleDirectionsUrl(target, mode)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold transition-colors ${primary}`}
        aria-label={`${MODE_LABEL[mode]} to ${target.name} in Google Maps`}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M21.7 11.3 12.7 2.3a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4ZM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5-3.5 3.5Z" />
        </svg>
        {MODE_LABEL[mode]}
      </a>
      {ios != null ? (
        <a
          href={appleDirectionsUrl(target, mode, ios === 0 || ios >= 18.4)}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-bold transition-colors ${secondary}`}
          aria-label={`${MODE_LABEL[mode]} to ${target.name} in Apple Maps`}
        >
          Apple Maps
        </a>
      ) : null}
    </div>
  );
}
