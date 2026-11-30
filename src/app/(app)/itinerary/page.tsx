import { SectionHeader } from "@/components/ui/SectionHeader";
import { DayCard } from "@/components/itinerary/DayCard";
import { Scene3D } from "@/components/three/Scene3D";
import { trip } from "@/lib/seed/trip-seed";

export default function ItineraryPage() {
  return (
    <div className="flex flex-col gap-6">
      <Scene3D type="route" color="#dd6b35" className="h-44 sm:h-52" />
      <SectionHeader
        title="Day by day"
        subtitle={`${trip.days.length} days, ${trip.nights} nights. Tap a day for legs, timings and stops.`}
      />
      <ol className="flex flex-col gap-4">
        {trip.days.map((day, index) => (
          <li key={day.id}>
            <DayCard day={day} index={index} />
          </li>
        ))}
      </ol>
    </div>
  );
}
