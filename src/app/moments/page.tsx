import type { Metadata } from "next";
import Link from "next/link";
import { MomentsHero } from "@/components/moments/MomentsHero";
import { MomentsRoute } from "@/components/moments/MomentsRoute";
import { MomentsDays } from "@/components/moments/MomentsDays";
import { MomentsGallery } from "@/components/moments/MomentsGallery";
import { trip, photos } from "@/lib/seed/trip-seed";

const DESCRIPTION =
  "Seven friends, one van, six nights: Phoenix to San Diego, San Diego beaches, two nights in LA with a Malibu sunset, the Big Sur coast, and New Year's Eve in San Francisco.";

// Open Graph + Twitter card so the shared link previews well on social apps.
export const metadata: Metadata = {
  title: `${trip.title} · ${trip.subtitle}`,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    title: `${trip.title} · ${trip.subtitle}`,
    description: DESCRIPTION,
    siteName: trip.title,
  },
  twitter: {
    card: "summary_large_image",
    title: `${trip.title} · ${trip.subtitle}`,
    description: DESCRIPTION,
  },
};

/**
 * Public, NOT editor-gated recap page. It lives outside the (app) shell so a
 * shared link opens straight into a warm, full-bleed story. Renders fully in
 * mock mode from the seed.
 */
export default function MomentsPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <MomentsHero trip={trip} />
      <MomentsRoute trip={trip} />
      <MomentsDays days={trip.days} />
      <MomentsGallery photos={photos.filter((p) => !p.id.startsWith("photo-place-"))} />

      <footer className="mx-auto w-full max-w-3xl px-6 pb-16 pt-6 text-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg bg-ember-500 px-5 text-sm font-bold text-white transition-colors hover:bg-ember-600"
        >
          Open the trip plan
        </Link>
        <p className="mt-6 text-xs text-muted">
          {trip.bookingStatus}
        </p>
      </footer>
    </main>
  );
}
