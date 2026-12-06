import { DayCard } from "@/components/itinerary/DayCard";
import { TripGlance } from "@/components/trip/TripGlance";
import { trip } from "@/lib/seed/trip-seed";

export default function ItineraryPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-ink-900">The plan</h1>
        <p className="text-base font-bold text-ink-800">{trip.subtitle}</p>
      </header>
      <TripGlance />
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-extrabold text-ink-900">Day by day</h2>
        <ol className="flex flex-col gap-3">
          {trip.days.map((day) => (
            <li key={day.id}>
              <DayCard day={day} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
