import Link from "next/link";
import { PlacesChecklistLoader } from "@/components/places/PlacesChecklistLoader";

export default function PlacesPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-ink-900">Places checklist</h1>
        <p className="text-base text-ink-800">
          Every place from our lists, grouped along the route. Green chips are in our plan; blue chips are in the draft
          we&apos;re reviewing day by day. Tick what you want to see: your ticks stay on this phone. Each place shows how
          far it is from the Mexico border. See the route on the{" "}
          <Link href="/map" className="font-bold text-ember-600 underline underline-offset-2">
            Map
          </Link>
          .
        </p>
      </header>
      <PlacesChecklistLoader />
    </div>
  );
}
