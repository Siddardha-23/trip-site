import { SplitTitle } from "@/components/ui/SplitTitle";
import Image from "next/image";
import Link from "next/link";
import { driveHoursLabel } from "@/components/itinerary/DayHero";
import { resolvePhotoUrl } from "@/lib/images/storage";
import { getStopImage } from "@/lib/itinerary/stop-media";
import { formatClock } from "@/lib/trip/clock";
import type { Day } from "@/lib/types";

function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** One day in the week list: photo strip on the left, date + title + three facts. */
export function DayCard({ day }: { day: Day; index?: number }) {
  // No hero (e.g. the fly-home day): borrow the first stop photo.
  const photo = resolvePhotoUrl(day.heroImage?.url ?? day.stops.map((s) => getStopImage(s)).find(Boolean)?.url ?? null);
  const drive = driveHoursLabel(day);
  const facts = [
    drive,
    day.sunset ? `Sunset ${formatClock(day.sunset)}` : null,
    day.overnight ? `Sleep: ${day.overnight}` : "Fly home",
  ].filter(Boolean) as string[];

  return (
    <Link
      href={`/itinerary/${day.dayNumber}`}
      className="group flex min-h-28 overflow-hidden rounded-xl border border-sand-200 bg-surface transition-colors hover:border-ember-400"
    >
      <div className="relative w-28 shrink-0 bg-sand-100 sm:w-44">
        {photo ? (
          <Image src={photo} alt="" fill sizes="(max-width: 640px) 112px, 176px" className="object-cover" />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-3 sm:p-4">
        <span className="flex items-center gap-2 text-sm font-extrabold text-ember-600">
          <span>Day {day.dayNumber}</span>
          <span aria-hidden className="h-1 w-1 rounded-full bg-ember-500" />
          <span>{`${day.weekday.slice(0, 3)}, ${shortDate(day.date)}`}</span>
        </span>
        <h2 className="text-base font-extrabold leading-snug text-ink-900 sm:text-lg"><SplitTitle title={day.title} detailClassName="text-[0.85em] text-muted" /></h2>
        <ul className="flex flex-wrap gap-1.5 text-sm font-bold text-ink-800">
          {facts.map((f) => (
            <li key={f} className="rounded-md bg-sand-100 px-2 py-0.5">{f}</li>
          ))}
          {day.planB ? <li className="verify-chip rounded-md px-2 py-0.5">Has a Plan B</li> : null}
        </ul>
      </div>
    </Link>
  );
}
