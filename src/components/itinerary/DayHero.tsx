import { SplitTitle } from "@/components/ui/SplitTitle";
import Image from "next/image";
import { resolvePhotoUrl } from "@/lib/images/storage";
import { formatClock } from "@/lib/trip/clock";
import type { Day } from "@/lib/types";

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function driveHoursLabel(day: Day): string | null {
  if (day.legs.length === 0) return null;
  const low = day.legs.reduce((sum, leg) => sum + leg.driveTimeHoursLow, 0);
  const high = day.legs.reduce((sum, leg) => sum + leg.driveTimeHoursHigh, 0);
  const fmt = (h: number) => (Number.isInteger(h) ? `${h}` : h.toFixed(1));
  return low === high ? `${fmt(low)} h drive` : `${fmt(low)}–${fmt(high)} h drive`;
}

/** Day hero: the place photo, the day's title in road-sign type, and four facts. */
export function DayHero({ day }: { day: Day }) {
  const heroSrc = resolvePhotoUrl(day.heroImage?.url ?? null);
  const drive = driveHoursLabel(day);

  const facts = [
    `Day ${day.dayNumber} · ${formatDate(day.date)}`,
    drive,
    day.sunset ? `Sunset ${formatClock(day.sunset)}` : null,
    day.overnight ? `Sleep: ${day.overnight}` : "Fly home",
  ].filter(Boolean) as string[];

  return (
    <header className="relative isolate overflow-hidden rounded-2xl bg-ink-900 text-white">
      {heroSrc ? (
        <>
          <Image
            src={heroSrc}
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 900px"
            className="-z-20 object-cover"
          />
          {/* Legibility scrim only: darkens the bottom where the text sits. */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(16,24,28,0.88)_0%,rgba(16,24,28,0.45)_55%,rgba(16,24,28,0.1)_100%)]"
          />
        </>
      ) : null}
      <div className="flex min-h-56 flex-col justify-end gap-3 p-5 sm:min-h-72 sm:p-8">
        <h1 className="max-w-2xl text-2xl font-extrabold leading-tight sm:text-4xl">
          <SplitTitle title={day.title} detailClassName="opacity-90" />
        </h1>
        <ul className="flex flex-wrap gap-2 text-sm">
          {facts.map((fact) => (
            <li key={fact} className="rounded-md bg-white/15 px-2.5 py-1 font-bold backdrop-blur-[2px]">
              {fact}
            </li>
          ))}
        </ul>
      </div>
      {day.heroImage?.source ? (
        <p className="sr-only">Photo: {day.heroImage.source}</p>
      ) : null}
    </header>
  );
}
