import { TransitCard } from "@/components/transit/TransitCard";
import { transitGuides } from "@/lib/seed/trip-seed";

export const metadata = { title: "Getting around · Road trip" };

/** Every "how to ride it" card, grouped by city, so nobody has to research on the spot. */
export default function TransitPage() {
  const cities = Array.from(new Set(transitGuides.map((g) => g.city)));
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold text-ink-900">Getting around</h1>
        <p className="max-w-xl text-base text-ink-800">
          Drive in San Diego and on the coast. In LA, transit is optional. In San Francisco, park the van and ride.
          Each card is step by step, and they all work offline once opened.
        </p>
      </header>
      {cities.map((city) => (
        <section key={city} className="flex flex-col gap-3">
          <h2 className="text-lg font-extrabold text-ink-900">{city}</h2>
          {transitGuides
            .filter((g) => g.city === city)
            .map((guide) => (
              <TransitCard key={guide.id} guide={guide} />
            ))}
        </section>
      ))}
    </div>
  );
}
