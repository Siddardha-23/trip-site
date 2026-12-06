import { DayCard } from "@/components/itinerary/DayCard";
import { trip } from "@/lib/seed/trip-seed";

export default function ItineraryPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-ink-900">The plan</h1>
        <p className="text-base text-ink-800">{trip.overnightSummary}</p>
      </header>
      <ol className="flex flex-col gap-3">
        {trip.days.map((day) => (
          <li key={day.id}>
            <DayCard day={day} />
          </li>
        ))}
      </ol>
    </div>
  );
}
