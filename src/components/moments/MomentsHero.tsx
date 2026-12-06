import Image from "next/image";
import { resolvePhotoUrl } from "@/lib/images/storage";
import type { Trip } from "@/lib/types";

/** Opens the public recap: the trip's last big view, its name, and the plain numbers. */
export function MomentsHero({ trip }: { trip: Trip }) {
  const nyeDay = [...trip.days].reverse().find((d) => d.heroImage);
  const photo = resolvePhotoUrl(nyeDay?.heroImage?.url ?? null);
  const miles = trip.days.reduce((sum, d) => sum + d.legs.reduce((s, l) => s + l.miles, 0), 0);
  const cities = Array.from(new Set(trip.days.map((d) => d.overnight).filter(Boolean)));

  return (
    <header className="relative isolate overflow-hidden bg-ink-900 text-white">
      {photo ? (
        <>
          <Image src={photo} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(16,24,28,0.9)_0%,rgba(16,24,28,0.5)_60%,rgba(16,24,28,0.2)_100%)]"
          />
        </>
      ) : null}
      <div className="mx-auto flex min-h-[70svh] max-w-3xl flex-col justify-end gap-3 px-6 pb-12 pt-24">
        <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">{trip.title}</h1>
        <p className="text-lg font-bold text-white/90">{trip.subtitle}</p>
        <p className="max-w-xl text-base text-white/85">
          About {miles.toLocaleString("en-US")} miles of road, {trip.nights} nights in {cities.join(", ")}, and
          midnight on the Embarcadero.
        </p>
      </div>
    </header>
  );
}
