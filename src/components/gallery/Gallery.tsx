"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useEntityList } from "@/hooks/use-entity-list";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PhotoTile } from "@/components/gallery/PhotoTile";
import { PhotoLightbox } from "@/components/gallery/PhotoLightbox";
import { PhotoUploader } from "@/components/gallery/PhotoUploader";
import type { Day, Photo } from "@/lib/types";

interface DayGroup {
  key: string;
  title: string;
  photos: Photo[];
}

/**
 * Per-day photo gallery with a lightbox. Reads photos through the repository
 * (seeded sample photos in mock mode, live Storage-backed records when
 * Supabase is configured) and groups them by day for clear segregation.
 */
export function Gallery({ days, seed }: { days: Day[]; seed: Photo[] }) {
  const { items } = useEntityList("photos", seed);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Flat, stable order drives the lightbox; groups drive the layout.
  const ordered = useMemo(() => {
    const dayOrder = new Map(days.map((d, i) => [d.id, i]));
    // Place reference photos (stop cards) aren't trip memories; keep them out.
    return items.filter((p) => !p.id.startsWith("photo-place-")).sort((a, b) => {
      const ai = a.dayId ? dayOrder.get(a.dayId) ?? 99 : 99;
      const bi = b.dayId ? dayOrder.get(b.dayId) ?? 99 : 99;
      if (ai !== bi) return ai - bi;
      return a.id.localeCompare(b.id);
    });
  }, [items, days]);

  const groups = useMemo<DayGroup[]>(() => {
    const byDay = new Map<string, Photo[]>();
    for (const photo of ordered) {
      const key = photo.dayId ?? "unsorted";
      const list = byDay.get(key) ?? [];
      list.push(photo);
      byDay.set(key, list);
    }
    const result: DayGroup[] = [];
    for (const day of days) {
      const dayPhotos = byDay.get(day.id);
      if (dayPhotos && dayPhotos.length) {
        result.push({
          key: day.id,
          title: `Day ${day.dayNumber} · ${day.title}`,
          photos: dayPhotos,
        });
      }
    }
    const unsorted = byDay.get("unsorted");
    if (unsorted && unsorted.length) {
      result.push({ key: "unsorted", title: "More photos", photos: unsorted });
    }
    return result;
  }, [ordered, days]);

  const indexOf = (photo: Photo) => ordered.findIndex((p) => p.id === photo.id);

  return (
    <div className="flex flex-col gap-6">
      <PhotoUploader days={days} />

      <Card className="flex flex-col gap-2 bg-gradient-to-br from-sand-100 to-surface sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-800">
          Every photo lands under its day. When the trip is done, the public
          recap stitches the best of them into one shareable page.
        </p>
        <Link
          href="/moments"
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-clay-700 hover:underline"
        >
          View the public recap →
        </Link>
      </Card>

      {groups.length === 0 ? (
        <EmptyState
          title="No photos yet"
          description="Photos added to the trip appear here, grouped by day."
        />
      ) : (
        groups.map((group) => (
          <Card key={group.key} className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-ember-500/15 px-3 py-1 text-sm font-medium text-clay-700">
              <CameraGlyph />
              {group.title}
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {group.photos.map((photo) => (
                <PhotoTile
                  key={photo.id}
                  photo={photo}
                  onOpen={() => setOpenIndex(indexOf(photo))}
                />
              ))}
            </div>
          </Card>
        ))
      )}

      {openIndex !== null ? (
        <PhotoLightbox
          photos={ordered}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onNavigate={setOpenIndex}
        />
      ) : null}
    </div>
  );
}

/** Stroke-only camera icon (0 0 24 24 viewBox) for day group headers. */
function CameraGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
    </svg>
  );
}
