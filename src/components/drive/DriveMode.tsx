"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { splitTitle } from "@/components/ui/SplitTitle";
import { usePacificNow } from "@/hooks/use-pacific-now";
import { getStopImage } from "@/lib/itinerary/stop-media";
import { appleDirectionsUrl, googleDirectionsUrl, iosVersion } from "@/lib/nav/directions";
import { people, trip } from "@/lib/seed/trip-seed";
import { formatClock, hhmmToMinutes, stopTiming, tripPhase } from "@/lib/trip/clock";
import { placeById, stopMode } from "@/lib/trip/lookup";
import { departLabel, legDirectionsUrl, placeLegs, shortPlace } from "@/lib/trip/legs";

const noop = () => () => undefined;

function readDayParam(): number | null {
  const v = Number(new URLSearchParams(window.location.search).get("day"));
  return Number.isInteger(v) && v >= 1 && v <= trip.days.length ? v : null;
}

/** Keep the screen on while drive mode is open (where the browser allows it). */
function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        const wl = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock;
        if (!wl) return;
        const l = await wl.request("screen");
        if (cancelled) void l.release();
        else lock = l;
      } catch {
        // Denied or unsupported: the screen just follows the phone's setting.
      }
    };
    void request();
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, []);
}

/**
 * Car view: one stop at a time in huge type, one giant Navigate button,
 * big Back / Next. Starts on the stop that's next by the clock.
 */
export function DriveMode() {
  useWakeLock();
  const now = usePacificNow();
  const dayParam = useSyncExternalStore(noop, readDayParam, () => null);
  const ios = useSyncExternalStore(noop, () => iosVersion(navigator.userAgent), () => null);
  const [picked, setPicked] = useState<{ day: number; index: number } | null>(null);

  if (!now) return <div className="min-h-dvh bg-ink-900" />;

  const phase = tripPhase(trip, now);
  const liveDay = phase.kind === "during" ? phase.day : null;
  const dayNumber = picked?.day ?? dayParam ?? liveDay?.dayNumber ?? 1;
  const day = trip.days.find((d) => d.dayNumber === dayNumber) ?? trip.days[0];
  const stops = day.stops;

  let index = picked && picked.day === day.dayNumber ? picked.index : 0;
  if (!picked && liveDay?.id === day.id) {
    const timing = stopTiming(day, now.minutes);
    const focus = timing.current ?? timing.next;
    const i = focus ? stops.findIndex((s) => s.id === focus.id) : stops.length - 1;
    index = Math.max(0, i);
  }
  const stop = stops[index];
  const after = stops[index + 1];
  const place = placeById(stop?.placeId);
  const image = stop ? getStopImage(stop) : null;
  const mode = stop ? stopMode(stop) : "driving";
  const drivers = (day.driverIds ?? []).map((id) => people.find((p) => p.id === id)?.name).filter(Boolean);
  const sunsetMin = hhmmToMinutes(day.sunset);
  const go = (i: number) => setPicked({ day: day.dayNumber, index: Math.min(Math.max(i, 0), stops.length - 1) });
  const [main, detail] = stop ? splitTitle(stop.name) : ["", null];
  // A drive that starts after this stop (or before the first one).
  const placed = placeLegs(day);
  const nextDrive = stop
    ? placed.find((p) => p.afterStopId === stop.id) ?? (index === 0 ? placed.find((p) => p.afterStopId === null) : undefined)
    : undefined;

  return (
    <div className="flex min-h-dvh flex-col bg-ink-900 text-white">
      <header className="flex items-center justify-between gap-3 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))]">
        <div>
          <p className="text-base font-bold text-white/70">
            Day {day.dayNumber} · {day.weekday}
          </p>
          <p className="text-lg font-extrabold">
            Stop {index + 1} of {stops.length}
          </p>
        </div>
        <Link href={`/itinerary/${day.dayNumber}`} className="inline-flex min-h-12 items-center rounded-lg px-4 text-base font-bold ring-1 ring-white/40">
          Exit
        </Link>
      </header>

      {image ? (
        <div className="relative mx-4 h-36 overflow-hidden rounded-2xl sm:h-56">
          <Image src={image.url} alt="" fill sizes="100vw" className="object-cover" priority />
        </div>
      ) : null}

      <main className="flex flex-1 flex-col gap-5 px-4 py-5">
        {stop ? (
          <>
            <div className="flex flex-col gap-2">
              {stop.time ? <p className="text-2xl font-extrabold text-glow-300">{stop.time}</p> : null}
              <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">{main}</h1>
              {detail ? <p className="text-xl font-bold text-white/85">{detail}</p> : null}
              {place?.address ? <p className="text-lg text-white/70">{place.address}</p> : null}
            </div>

            {stop.kind === "departure" ? (
              <p className="rounded-xl bg-white/10 p-4 text-xl font-bold">Load up, fuel up, go. Tap Next stop for the first navigation.</p>
            ) : place && place.lat != null ? (
              <div className="flex flex-col gap-3">
                <a
                  href={googleDirectionsUrl(place, mode)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-20 items-center justify-center gap-3 rounded-2xl bg-ember-500 text-2xl font-extrabold"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor">
                    <path d="M12 2 4.5 20.3l.7.7L12 18l6.8 3 .7-.7L12 2Z" />
                  </svg>
                  {mode === "walking" ? "Walk there" : mode === "transit" ? "Transit there" : "Navigate"}
                </a>
                {ios != null ? (
                  <a
                    href={appleDirectionsUrl(place, mode, ios === 0 || ios >= 18.4)}
                    className="flex min-h-14 items-center justify-center rounded-2xl text-lg font-bold ring-1 ring-white/40"
                  >
                    Open in Apple Maps
                  </a>
                ) : null}
              </div>
            ) : (
              <p className="rounded-xl bg-white/10 p-4 text-lg">You&apos;re already here. Enjoy it.</p>
            )}

            {stop.description ? (
              <details className="rounded-xl bg-white/10">
                <summary className="flex min-h-14 cursor-pointer items-center px-4 text-lg font-bold">What to know</summary>
                <p className="px-4 pb-4 text-lg leading-relaxed text-white/85">{stop.description}</p>
              </details>
            ) : null}

            {nextDrive ? (
              <a
                href={legDirectionsUrl(nextDrive.leg)}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col gap-1 rounded-2xl bg-glow-300 p-4 text-ink-900"
              >
                <span className="text-base font-bold">
                  {nextDrive.afterStopId === null ? "First" : "Then"}: leave {departLabel(nextDrive.leg.departTime)}
                </span>
                <span className="font-display text-2xl font-extrabold leading-tight">
                  {shortPlace(nextDrive.leg.from)} → {shortPlace(nextDrive.leg.to)}
                </span>
                <span className="text-base font-bold">
                  {nextDrive.leg.miles} mi · {nextDrive.leg.driveTime}
                </span>
              </a>
            ) : null}

            <ul className="grid grid-cols-2 gap-2 text-base">
              {after ? (
                <li className="col-span-2 rounded-xl bg-white/10 p-3">
                  <span className="block text-sm text-white/60">After this</span>
                  <span className="font-bold">
                    {splitTitle(after.name)[0]}
                    {after.time ? ` · ${after.time}` : ""}
                  </span>
                </li>
              ) : null}
              {day.lodging ? (
                <li className="col-span-2 rounded-xl bg-white/10 p-3">
                  <span className="block text-sm text-white/60">Tonight</span>
                  <span className="font-bold">{day.lodging.name ?? day.lodging.area}</span>
                </li>
              ) : null}
              {drivers.length > 0 ? (
                <li className="rounded-xl bg-white/10 p-3">
                  <span className="block text-sm text-white/60">Driving</span>
                  <span className="font-bold">{drivers.join(" → ")}</span>
                </li>
              ) : null}
              {sunsetMin != null && day.sunset ? (
                <li className="rounded-xl bg-white/10 p-3">
                  <span className="block text-sm text-white/60">Sunset</span>
                  <span className="font-bold">{formatClock(day.sunset)}</span>
                </li>
              ) : null}
            </ul>
          </>
        ) : (
          <p className="text-2xl font-bold">No stops planned today.</p>
        )}
      </main>

      <nav
        aria-label="Stops"
        className="sticky bottom-0 grid grid-cols-2 gap-3 bg-ink-900 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]"
      >
        <button
          type="button"
          onClick={() => (index > 0 ? go(index - 1) : day.dayNumber > 1 && setPicked({ day: day.dayNumber - 1, index: 0 }))}
          disabled={index === 0 && day.dayNumber === 1}
          className="min-h-16 rounded-2xl text-xl font-extrabold ring-1 ring-white/40 disabled:opacity-30"
        >
          {index === 0 && day.dayNumber > 1 ? `Day ${day.dayNumber - 1}` : "Back"}
        </button>
        <button
          type="button"
          onClick={() =>
            index < stops.length - 1 ? go(index + 1) : day.dayNumber < trip.days.length && setPicked({ day: day.dayNumber + 1, index: 0 })
          }
          disabled={index === stops.length - 1 && day.dayNumber === trip.days.length}
          className="min-h-16 rounded-2xl bg-white text-xl font-extrabold text-ink-900 disabled:opacity-30"
        >
          {index === stops.length - 1 && day.dayNumber < trip.days.length ? `Day ${day.dayNumber + 1}` : "Next stop"}
        </button>
      </nav>
    </div>
  );
}
