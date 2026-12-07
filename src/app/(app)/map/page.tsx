import Link from "next/link";
import { MapTabs } from "@/components/map/MapTabs";
import { NearMeList } from "@/components/places/NearMeList";

export default function MapPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-ink-900">Map</h1>
        <p className="text-base text-ink-800">
          The route day by day, with how far each stop is from the Mexico border. Switch to All places for
          Drive, Walk or Transit from where you are. Ideas we haven&apos;t placed yet are on the{" "}
          <Link href="/places" className="font-bold text-ember-600 underline underline-offset-2">
            Places checklist
          </Link>
          .
        </p>
      </header>
      <MapTabs />
      <NearMeList />
    </div>
  );
}
