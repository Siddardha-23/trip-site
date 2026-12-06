import Image from "next/image";
import Link from "next/link";
import { getStopImage } from "@/lib/itinerary/stop-media";
import { getStopKindIcon } from "@/lib/itinerary/stop-icons";
import { splitTitle } from "@/components/ui/SplitTitle";
import { formatClock } from "@/lib/trip/clock";
import { trip } from "@/lib/seed/trip-seed";
import { departLabel, departureLeg, shortPlace } from "@/lib/trip/legs";
import type { Day } from "@/lib/types";

/**
 * Today's route at a glance: a row of stop bubbles (photo, short name, time)
 * from where the day starts to where we sleep. Each bubble jumps to its card.
 */
export function DayRouteBand({ day }: { day: Day }) {
  const first = day.stops[0];
  // Days after the first start where last night was spent.
  const prev = trip.days.find((d) => d.dayNumber === day.dayNumber - 1);
  const startName = prev?.overnight ?? (first ? splitTitle(first.name)[0].replace(/^Leave /, "") : "—");
  const startDetail = prev?.lodging?.area ? "Check out of the hotel" : null;
  const leaving = departureLeg(day);
  const sleep = day.overnight ? `${day.overnight}` : "Fly home";
  const sleepDetail = day.lodging?.name ?? day.lodging?.area;
  // Collapse consecutive stops at the same place into one bubble.
  const bubbles = day.stops.filter((s, i) => !(s.placeId && day.stops[i - 1]?.placeId === s.placeId));

  return (
    <section aria-label="Today's route" className="flex flex-col gap-3 rounded-2xl bg-surface p-4 ring-1 ring-sand-200">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-muted">Start</p>
          <p className="font-display text-lg font-extrabold leading-tight text-ink-900">
            {startName}
          </p>
          {startDetail ? <p className="text-sm text-ink-800">{startDetail}</p> : null}
          {first?.at ? <p className="text-sm text-ink-800">First stop {formatClock(first.at)}</p> : null}
          {leaving && departLabel(leaving.leg.departTime) ? (
            <p className="mt-1 inline-flex w-fit rounded-md bg-ink-900 px-2 py-0.5 text-sm font-extrabold text-white">
              {leaving.moving ? `Leave ${shortPlace(leaving.leg.from)}` : "On the road"} {departLabel(leaving.leg.departTime)}
            </p>
          ) : null}
        </div>
        <svg aria-hidden viewBox="0 0 24 24" className="h-7 w-7 text-ember-500" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12h15M13 6l6 6-6 6" />
        </svg>
        <div className="min-w-0 text-right">
          <p className="text-sm font-bold text-muted">{day.overnight ? "Sleep" : "End"}</p>
          <p className="font-display text-lg font-extrabold leading-tight text-ink-900">{sleep}</p>
          {sleepDetail ? <p className="text-sm text-ink-800">{sleepDetail}</p> : null}
        </div>
      </div>

      <ol className="-mx-4 flex snap-x gap-1 overflow-x-auto px-4 pb-1" aria-label="Stops in order">
        {bubbles.map((stop, i) => {
          const image = getStopImage(stop);
          const { path } = getStopKindIcon(stop.kind);
          return (
            <li key={stop.id} className="flex shrink-0 snap-start items-start">
              {i > 0 ? <span aria-hidden className="mt-7 h-0.5 w-4 shrink-0 bg-sand-300" /> : null}
              <Link href={`#${stop.id}`} className="flex w-24 flex-col items-center gap-1 text-center">
                <span className="relative h-14 w-14 overflow-hidden rounded-full bg-sand-100 ring-2 ring-surface outline outline-1 outline-sand-300">
                  {image ? (
                    <Image src={image.url} alt="" fill sizes="56px" className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-ember-600">
                      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                        <path d={path} />
                      </svg>
                    </span>
                  )}
                </span>
                <span className="line-clamp-2 text-sm font-bold leading-tight text-ink-900">
                  {splitTitle(stop.name)[0].replace(/^Leave /, "")}
                </span>
                {stop.at ? <span className="text-sm text-muted">{formatClock(stop.at)}</span> : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
