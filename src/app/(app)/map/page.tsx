import { MapSection } from "@/components/map/MapSection";
import { NearMeList } from "@/components/places/NearMeList";

export default function MapPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-ink-900">Map</h1>
        <p className="text-base text-ink-800">Every place on the trip. Tap Drive, Walk or Transit to go there from where you are.</p>
      </header>
      <MapSection />
      <NearMeList />
    </div>
  );
}
