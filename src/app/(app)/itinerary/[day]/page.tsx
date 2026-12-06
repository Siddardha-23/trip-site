import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayHero } from "@/components/itinerary/DayHero";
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

      <ul className="flex flex-wrap gap-2 text-sm font-bold">
        {drivers.length > 0 ? (
          <li className="rounded-md bg-surface px-3 py-1.5 text-ink-800 ring-1 ring-sand-200">
            Driving: {drivers.join(" → ")}
          </li>
        ) : null}
        {day.lodging ? (
          <li className="rounded-md bg-surface px-3 py-1.5 text-ink-800 ring-1 ring-sand-200">
            Tonight: {day.lodging.name ?? day.lodging.area}
          </li>
        ) : null}
      </ul>

      {day.planB ? <PlanB planB={day.planB} dayId={day.id} /> : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-extrabold text-ink-900">The day</h2>
        <ol className="flex flex-col gap-3">
          {day.stops.map((stop, i) => (
            <li key={stop.id}>
              <StopCard stop={stop} previous={day.stops[i - 1]} />
            </li>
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
