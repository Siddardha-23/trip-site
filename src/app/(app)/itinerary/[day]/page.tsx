import { Fragment } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayHero } from "@/components/itinerary/DayHero";
import { DayRouteBand } from "@/components/itinerary/DayRouteBand";
import { DriveLegCard } from "@/components/itinerary/DriveLegCard";
import { placeLegs } from "@/lib/trip/legs";
import { StopCard } from "@/components/itinerary/StopCard";
import { PlanB } from "@/components/itinerary/PlanB";
import { DayExtras } from "@/components/itinerary/DayExtras";
import { DayPhotoStrip } from "@/components/itinerary/DayPhotoStrip";
import { DayInfoCards } from "@/components/itinerary/DayInfoCards";
import { CollapsibleSection } from "@/components/itinerary/CollapsibleSection";
import { StopsLibrary } from "@/components/places/StopsLibrary";
import { TransitCard } from "@/components/transit/TransitCard";
import { guidesByIds } from "@/lib/trip/lookup";
import { people, photos, trip } from "@/lib/seed/trip-seed";

export function generateStaticParams() {
  return trip.days.map((day) => ({ day: String(day.dayNumber) }));
}

export default function DayPage({ params }: { params: Promise<{ day: string }> }) {
  return (
    <Suspense>
      <DayContent params={params} />
    </Suspense>
  );
}

async function DayContent({ params }: { params: Promise<{ day: string }> }) {
  const { day: dayParam } = await params;
  const index = trip.days.findIndex((d) => String(d.dayNumber) === dayParam);
  if (index < 0) notFound();
  const day = trip.days[index];
  const prev = trip.days[index - 1];
  const next = trip.days[index + 1];

  const dayPhotos = photos.filter((photo) => photo.dayId === day.id);
  const guides = guidesByIds(day.transitGuideIds);
  const drivers = (day.driverIds ?? [])
    .map((id) => people.find((p) => p.id === id)?.name)
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <nav className="flex items-center justify-between text-sm font-bold">
        {prev ? (
          <Link href={`/itinerary/${prev.dayNumber}`} className="inline-flex min-h-11 items-center text-muted hover:text-ink-900">
            ← Day {prev.dayNumber}
          </Link>
        ) : (
          <Link href="/itinerary" className="inline-flex min-h-11 items-center text-muted hover:text-ink-900">
            ← All days
          </Link>
        )}
        {next ? (
          <Link href={`/itinerary/${next.dayNumber}`} className="inline-flex min-h-11 items-center text-muted hover:text-ink-900">
            Day {next.dayNumber} →
          </Link>
        ) : null}
      </nav>

      <DayHero day={day} />

      <DayRouteBand day={day} />

      <div className="flex flex-wrap items-center gap-2">
        {drivers.length > 0 ? (
          <span className="rounded-md bg-surface px-3 py-2 text-sm font-bold text-ink-800 ring-1 ring-sand-200">
            Driving: {drivers.join(" → ")}
          </span>
        ) : null}
        <Link
          href={`/drive?day=${day.dayNumber}`}
          className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-lg bg-ink-900 px-4 text-sm font-extrabold text-white"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="2" />
            <path d="M12 14v7M10.2 11 3.5 9.5M13.8 11l6.7-1.5" />
          </svg>
          Drive mode
        </Link>
      </div>

      {day.planB ? <PlanB planB={day.planB} dayId={day.id} /> : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-extrabold text-ink-900">The day</h2>
        <ol className="flex flex-col gap-3">
          {placeLegs(day)
            .filter((p) => p.afterStopId === null)
            .map((p) => (
              <li key={p.leg.id}>
                <DriveLegCard placed={p} />
              </li>
            ))}
          {day.stops.map((stop, i) => (
            <Fragment key={stop.id}>
              <li id={stop.id} className="scroll-mt-24">
                <StopCard stop={stop} previous={day.stops[i - 1]} />
              </li>
              {placeLegs(day)
                .filter((p) => p.afterStopId === stop.id)
                .map((p) => (
                  <li key={p.leg.id}>
                    <DriveLegCard placed={p} />
                  </li>
                ))}
            </Fragment>
          ))}
        </ol>
      </section>

      {guides.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold text-ink-900">Getting around today</h2>
          {guides.map((guide) => (
            <TransitCard key={guide.id} guide={guide} />
          ))}
        </section>
      ) : null}

      <DayExtras day={day} />

      {day.notes.length > 0 ? (
        <CollapsibleSection title="Good to know" subtitle="Fees, closures and safety for today">
          <DayInfoCards day={day} />
        </CollapsibleSection>
      ) : null}

      {dayPhotos.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold text-ink-900">Photos</h2>
          <DayPhotoStrip photos={dayPhotos} />
        </section>
      ) : null}

      <CollapsibleSection title="Edit stops" subtitle="Editors can add or change stops">
        <StopsLibrary seedDay={day} />
      </CollapsibleSection>
    </div>
  );
}
