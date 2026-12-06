import Image from "next/image";
import Link from "next/link";
import { trip } from "@/lib/seed/trip-seed";
import { formatDuration } from "@/lib/trip/clock";
import { shortDate, startPhoto, tripStays } from "@/lib/trip/stays";

function Pin({ tone }: { tone: "start" | "stay" | "end" | "here" }) {
  const cls =
    tone === "here" ? "bg-glow-400 ring-4 ring-glow-300" : tone === "stay" ? "bg-ember-500" : "bg-ink-800";
  return <span aria-hidden className={`relative z-10 mt-6 h-4 w-4 shrink-0 rounded-full ${cls}`} />;
}

function Drive({ miles, minutes, leave }: { miles: number; minutes: number; leave?: string }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <span aria-hidden className="w-4 shrink-0" />
      <span className="inline-flex items-center gap-2 rounded-md bg-sand-100 px-2.5 py-1 text-sm font-bold text-ink-800">
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3 17v-5l2-5h14l2 5v5" />
        </svg>
        Drive {miles} mi · {formatDuration(minutes)}+
      </span>
      {leave ? <span className="text-sm font-bold text-ember-600">leave {leave}</span> : null}
    </div>
  );
}

/**
 * Where we sleep each night, at a glance: start → each city (nights, dates,
 * neighbourhood, photo) → fly home. `today` (ISO) marks "You are here".
 */
export function TripGlance({ today }: { today?: string | null }) {
  const stays = tripStays();
  const first = trip.days[0];
  const last = trip.days[trip.days.length - 1];
  const start = startPhoto();
  const beforeTrip = !!today && today < first.date;
  const lastMiles = last.legs.reduce((s, l) => s + l.miles, 0);
  const lastMinutes = Math.round(last.legs.reduce((s, l) => s + l.driveTimeHoursLow, 0) * 60);

  return (
    <section aria-labelledby="glance-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="glance-title" className="text-xl font-extrabold text-ink-900">Where we sleep</h2>
        <span className="text-sm font-bold text-muted">
          {trip.nights} nights · {stays.length} cities
        </span>
      </div>
      <ol className="relative flex flex-col before:absolute before:bottom-8 before:left-[7px] before:top-8 before:w-0.5 before:bg-sand-300 before:content-['']">
        <li className="flex gap-3">
          <Pin tone={beforeTrip ? "here" : "start"} />
          <Link href="/itinerary/1" className="flex min-h-16 flex-1 items-center gap-3 rounded-xl bg-surface p-3 ring-1 ring-sand-200">
            {start ? (
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                <Image src={start} alt="" fill sizes="56px" className="object-cover" />
              </span>
            ) : null}
            <span className="flex flex-col">
              <span className="text-sm font-bold text-muted">Start{beforeTrip ? " · you are here" : ""}</span>
              <span className="font-display text-lg font-extrabold text-ink-900">Phoenix</span>
              <span className="text-sm text-ink-800">{shortDate(first.date)} · leave 7:00am AZ time</span>
            </span>
          </Link>
        </li>

        {stays.map((stay) => {
          const here = !!today && stay.days.some((d) => d.date === today);
          const firstNight = stay.nights[0];
          const lastNight = stay.nights[stay.nights.length - 1];
          const dayNums = stay.days.map((d) => d.dayNumber);
          return (
            <li key={stay.city} className="flex flex-col">
              {stay.driveIn ? <Drive {...stay.driveIn} /> : null}
              <div className="flex gap-3">
                <Pin tone={here ? "here" : "stay"} />
                <Link
                  href={`/itinerary/${dayNums[0]}`}
                  className={`flex min-h-24 flex-1 overflow-hidden rounded-xl bg-surface ${here ? "ring-2 ring-glow-400" : "ring-1 ring-sand-200"}`}
                >
                  {stay.photo ? (
                    <span className="relative w-24 shrink-0 sm:w-40">
                      <Image src={stay.photo} alt="" fill sizes="(max-width: 640px) 96px, 160px" className="object-cover" />
                    </span>
                  ) : null}
                  <span className="flex min-w-0 flex-1 flex-col gap-1 p-3">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-ember-500 px-2 py-0.5 text-sm font-extrabold text-white">
                        {stay.nights.length} {stay.nights.length === 1 ? "night" : "nights"}
                      </span>
                      {here ? (
                        <span className="rounded-md bg-glow-300 px-2 py-0.5 text-sm font-extrabold text-ink-900">You are here</span>
                      ) : null}
                    </span>
                    <span className="font-display text-xl font-extrabold leading-tight text-ink-900">{stay.city}</span>
                    <span className="text-sm font-bold text-ink-800">
                      {stay.nights.length === 1 ? shortDate(firstNight) : `${shortDate(firstNight)} – ${shortDate(lastNight)}`}
                      {" · "}Day {dayNums.length === 1 ? dayNums[0] : `${dayNums[0]}–${dayNums[dayNums.length - 1]}`}
                    </span>
                    <span className="text-sm text-muted">Sleep: {stay.where}</span>
                  </span>
                </Link>
              </div>
            </li>
          );
        })}

        {lastMiles > 0 ? (
          <li>
            <Drive miles={lastMiles} minutes={lastMinutes} />
          </li>
        ) : null}
        <li className="flex gap-3">
          <Pin tone={today === last.date ? "here" : "end"} />
          <Link href={`/itinerary/${last.dayNumber}`} className="flex min-h-16 flex-1 flex-col justify-center rounded-xl bg-surface p-3 ring-1 ring-sand-200">
            <span className="text-sm font-bold text-muted">End{today === last.date ? " · today" : ""}</span>
            <span className="font-display text-lg font-extrabold text-ink-900">Fly home from SFO</span>
            <span className="text-sm text-ink-800">{shortDate(last.date)} · return the van first</span>
          </Link>
        </li>
      </ol>
    </section>
  );
}
