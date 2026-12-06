"use client";
import { SplitTitle } from "@/components/ui/SplitTitle";

import Link from "next/link";
import { TripGlance } from "@/components/trip/TripGlance";
import { StopCard } from "@/components/itinerary/StopCard";
import { TransitCard } from "@/components/transit/TransitCard";
import { BookByStrip } from "@/components/today/BookByStrip";
import { GuideSign } from "@/components/today/GuideSign";
import { useMyLocation } from "@/hooks/use-my-location";
import { usePacificNow } from "@/hooks/use-pacific-now";
import { useEntityList } from "@/hooks/use-entity-list";
import { bookings as seedBookings, checklistItems, people, trip } from "@/lib/seed/trip-seed";
import { formatClock, formatDuration, hhmmToMinutes, stopTiming, tripPhase } from "@/lib/trip/clock";
import { guidesByIds } from "@/lib/trip/lookup";
import { departMinutes, placeLegs } from "@/lib/trip/legs";
import { DriveLegCard } from "@/components/itinerary/DriveLegCard";
import type { Day } from "@/lib/types";

function DayStrip() {
  return (
    <ol className="flex flex-col divide-y divide-sand-200 rounded-xl border border-sand-200 bg-surface">
      {trip.days.map((day) => (
        <li key={day.id}>
          <Link
            href={`/itinerary/${day.dayNumber}`}
            className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-sand-50"
          >
            <span className="w-14 shrink-0 font-display text-sm font-extrabold text-ember-600">
              {day.weekday.slice(0, 3)} {Number(day.date.slice(8))}
            </span>
            <span className="line-clamp-2 min-w-0 flex-1 text-sm font-bold text-ink-900">{day.title}</span>
            <span className="hidden shrink-0 text-sm text-muted sm:inline">
              {day.overnight ?? "Fly home"}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function BeforeTrip({ daysToGo, today }: { daysToGo: number; today: string | null }) {
  const prep = checklistItems.slice(0, 6);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="font-display text-5xl font-extrabold leading-none text-ember-600 sm:text-6xl">
          {daysToGo} {daysToGo === 1 ? "day" : "days"}
        </p>
        <p className="text-base font-bold text-ink-800">
          until we leave Phoenix · Sat Dec 26, 7:00am AZ time
        </p>
      </header>
      <Link
        href="/itinerary/1"
        className="guide-sign flex min-h-14 flex-col justify-center gap-0.5 px-5 py-3"
      >
        <span className="text-sm font-bold opacity-90">Day 1 · first stop</span>
        <span className="font-display text-xl font-extrabold">Phoenix → San Diego</span>
        <span className="text-sm font-bold opacity-90">Dateland, Imperial Sand Dunes, Desert View Tower, Ocean Beach, Cabrillo, Sunset Cliffs</span>
      </Link>
      <TripGlance today={today} />
      <BookByStrip today={today} />
      <section className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-surface p-4">
        <h2 className="text-lg font-extrabold text-ink-900">Before you leave</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {prep.map((item) => (
            <li key={item.id} className="flex items-start gap-2 text-sm text-ink-800">
              <span aria-hidden className="mt-1 h-3 w-3 shrink-0 rounded-sm border-2 border-ember-500" />
              {item.label}
            </li>
          ))}
        </ul>
        <Link href="/logistics" className="inline-flex min-h-11 w-fit items-center text-sm font-bold text-pacific-500 underline">
          Full checklist
        </Link>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-extrabold text-ink-900">The week</h2>
        <DayStrip />
      </section>
    </div>
  );
}

function DuringTrip({ day, minutes }: { day: Day; minutes: number }) {
  const { position } = useMyLocation();
  const { items: bookings } = useEntityList("bookings", seedBookings);
  const timing = stopTiming(day, minutes);
  const focus = timing.current ?? timing.next;
  const rest = timing.upcoming.filter((s) => s.id !== focus?.id);
  const sunset = hhmmToMinutes(day.sunset);
  const toSunset = sunset != null ? sunset - minutes : null;
  const drivers = (day.driverIds ?? []).map((id) => people.find((p) => p.id === id)?.name).filter(Boolean);
  const tickets = bookings.filter((b) => b.dayId === day.id && b.status !== "skipped");
  const guides = guidesByIds(day.transitGuideIds);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold text-muted">
          Day {day.dayNumber} of {trip.days.length} · {day.weekday}
        </p>
        <h1 className="text-2xl font-extrabold leading-tight text-ink-900 sm:text-3xl"><SplitTitle title={day.title} detailClassName="text-ink-800" /></h1>
      </header>

      {focus ? (
        <GuideSign stop={focus} label={timing.current ? "Now" : "Next"} nowMinutes={minutes} me={position} />
      ) : (
        <p className="rounded-xl bg-surface p-4 text-base font-bold text-ink-800 ring-1 ring-sand-200">
          That&apos;s the day. {day.lodging ? `Tonight: ${day.lodging.name ?? day.lodging.area}.` : ""}
        </p>
      )}

      <Link
        href={`/drive?day=${day.dayNumber}`}
        className="inline-flex min-h-12 w-fit items-center gap-2 rounded-lg bg-ink-900 px-4 text-base font-extrabold text-white"
      >
        Drive mode: big buttons for the car
      </Link>

      {(() => {
        // Drives still ahead today (or that started in the last 30 min).
        const ahead = placeLegs(day).filter((p) => (departMinutes(p.leg.departTime) ?? 0) >= minutes - 30);
        if (ahead.length === 0) return null;
        return (
          <section aria-label="Drives today" className="flex flex-col gap-2">
            <h2 className="text-lg font-extrabold text-ink-900">{ahead.some((p) => p.moving) ? "Moving day" : "Driving today"}</h2>
            {ahead.map((p) => (
              <DriveLegCard key={p.leg.id} placed={p} />
            ))}
          </section>
        );
      })()}

      <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {drivers.length > 0 ? (
          <li className="rounded-lg bg-surface p-3 ring-1 ring-sand-200">
            <span className="block text-sm text-muted">Driving</span>
            <span className="font-bold text-ink-900">{drivers.join(" → ")}</span>
          </li>
        ) : null}
        {toSunset != null && day.sunset ? (
          <li className="rounded-lg bg-surface p-3 ring-1 ring-sand-200">
            <span className="block text-sm text-muted">Sunset {formatClock(day.sunset)}</span>
            <span className="font-bold text-ink-900">{toSunset > 0 ? `in ${formatDuration(toSunset)}` : "after dark"}</span>
          </li>
        ) : null}
        {day.lodging ? (
          <li className="col-span-2 rounded-lg bg-surface p-3 ring-1 ring-sand-200">
            <span className="block text-sm text-muted">Tonight{day.lodging.checkIn ? ` · check-in ${day.lodging.checkIn}` : ""}</span>
            <span className="font-bold text-ink-900">{day.lodging.name ?? day.lodging.area}</span>
          </li>
        ) : null}
      </ul>

      {tickets.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-extrabold text-ink-900">Today&apos;s bookings</h2>
          <ul className="flex flex-col gap-2">
            {tickets.map((t) => (
              <li key={t.id} className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2 text-sm ring-1 ring-sand-200">
                <span className="font-bold text-ink-900">{t.title}</span>
                <span className={t.status === "booked" ? "text-ember-600" : "font-bold text-rose-500"}>
                  {t.status === "booked" ? (t.confirmationAt ? `In ${t.confirmationAt}` : "Booked") : "Not booked"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {rest.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold text-ink-900">Later today</h2>
          <ol className="flex flex-col gap-3">
            {rest.map((stop) => {
              const idx = day.stops.findIndex((s) => s.id === stop.id);
              return (
                <li key={stop.id}>
                  <StopCard stop={stop} previous={day.stops[idx - 1]} />
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {guides.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold text-ink-900">Getting around today</h2>
          {guides.map((g) => (
            <TransitCard key={g.id} guide={g} />
          ))}
        </section>
      ) : null}

      {timing.done.length > 0 ? (
        <section className="flex flex-col gap-1">
          <h2 className="text-sm font-bold text-muted">Done</h2>
          {timing.done.map((stop) => (
            <StopCard key={stop.id} stop={stop} emphasis="done" />
          ))}
        </section>
      ) : null}

      <Link href={`/itinerary/${day.dayNumber}`} className="inline-flex min-h-11 w-fit items-center text-sm font-bold text-pacific-500 underline">
        Full plan for today
      </Link>

      <TripGlance today={day.date} />
    </div>
  );
}

function AfterTrip() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold text-ink-900">We made it to San Francisco.</h1>
        <p className="text-base text-ink-800">Phoenix to the Golden Gate, Dec 26 – Jan 1. The photos and the numbers live on the recap page.</p>
      </header>
      <Link href="/moments" className="guide-sign inline-flex min-h-14 w-fit items-center px-6 font-display text-lg font-extrabold">
        Open the recap
      </Link>
      <DayStrip />
    </div>
  );
}

/** The home screen. Before the trip: countdown + what to book. During: today only. After: the recap. */
export function TodayView() {
  const now = usePacificNow();
  if (!now) {
    // Static shell: the week at a glance, identical for every visitor.
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold text-ink-900">{trip.title}</h1>
          <p className="text-base font-bold text-ink-800">{trip.subtitle}</p>
        </header>
        <DayStrip />
      </div>
    );
  }
  const phase = tripPhase(trip, now);
  if (phase.kind === "before") return <BeforeTrip daysToGo={phase.daysToGo} today={now.date} />;
  if (phase.kind === "during") return <DuringTrip day={phase.day} minutes={now.minutes} />;
  return <AfterTrip />;
}
