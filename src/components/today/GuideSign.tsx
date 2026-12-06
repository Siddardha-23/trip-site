"use client";
import { SplitTitle } from "@/components/ui/SplitTitle";

import { DirectionsButtons } from "@/components/places/DirectionsButtons";
import { formatMiles, haversineMiles, type LatLng } from "@/lib/geo/distance";
import { formatDuration, hhmmToMinutes } from "@/lib/trip/clock";
import { placeById, stopMode } from "@/lib/trip/lookup";
import type { Stop } from "@/lib/types";

interface GuideSignProps {
  stop: Stop;
  label: "Next" | "Now";
  nowMinutes: number;
  me: LatLng | null;
}

/**
 * The one loud element on the site: the next stop drawn as a green freeway
 * guide sign — destination in road-sign type, an "exit tab" with time/distance,
 * and the Navigate button right on the sign.
 */
export function GuideSign({ stop, label, nowMinutes, me }: GuideSignProps) {
  const place = placeById(stop.placeId);
  const at = hhmmToMinutes(stop.at);
  const minutesAway = at != null ? at - nowMinutes : null;
  const miles =
    me && place?.lat != null && place.lng != null
      ? haversineMiles(me, { lat: place.lat, lng: place.lng })
      : null;

  const tab =
    label === "Now"
      ? "You're here"
      : minutesAway != null && minutesAway > 0
        ? `in ${formatDuration(minutesAway)}`
        : stop.time ?? "Up next";

  return (
    <section aria-label={`${label}: ${stop.name}`} className="relative pt-5">
      <span className="absolute left-4 top-0 rounded-t-lg bg-ember-500 px-3 pb-1 pt-1.5 text-sm font-extrabold text-white shadow-[inset_0_2px_0_#fff,inset_2px_0_0_#fff,inset_-2px_0_0_#fff]">
        {label === "Now" ? "NOW" : "NEXT"} · {tab}
      </span>
      <div className="guide-sign flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl"><SplitTitle title={stop.name} /></p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-white/90">
            {stop.time ? <span>{stop.time}</span> : null}
            {miles != null ? <span>{formatMiles(miles)} away</span> : null}
            {stop.cost ? <span>{stop.cost}</span> : null}
          </p>
        </div>
        {place && place.lat != null ? (
          <DirectionsButtons target={place} mode={stopMode(stop)} tone="sign" />
        ) : null}
      </div>
    </section>
  );
}
