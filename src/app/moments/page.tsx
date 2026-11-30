import type { Metadata } from "next";
import Link from "next/link";
import { MomentsHero } from "@/components/moments/MomentsHero";
import { MomentsRoute } from "@/components/moments/MomentsRoute";
import { MomentsDays } from "@/components/moments/MomentsDays";
import { MomentsGallery } from "@/components/moments/MomentsGallery";
import { Scene3D } from "@/components/three/Scene3D";
import { trip, photos } from "@/lib/seed/trip-seed";

const DESCRIPTION =
  "Seven friends, one road, and five nights from the Arizona desert down to San Diego, up the Pacific Coast Highway through LA, and on to San Francisco for New Year's Eve.";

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
      <div className="mx-auto w-full max-w-3xl px-6 pt-8">
        <Scene3D type="globe" color="#dd6b35" className="h-56 sm:h-64" />
      </div>
      <MomentsRoute trip={trip} />
      <MomentsDays days={trip.days} />
      <MomentsGallery photos={photos} />

      <footer className="mx-auto w-full max-w-3xl px-6 pb-16 pt-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-ember-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ember-600"
        >
          Open the full trip plan →
        </Link>
        <p className="mt-6 text-xs text-muted">
          A planning draft. Nothing is booked yet.
        </p>
      </footer>
    </main>
  );
}
