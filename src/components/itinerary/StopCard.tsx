import { SplitTitle } from "@/components/ui/SplitTitle";
import Image from "next/image";
import Link from "next/link";
import { DirectionsButtons } from "@/components/places/DirectionsButtons";
import { getStopKindIcon } from "@/lib/itinerary/stop-icons";
import { getStopImage } from "@/lib/itinerary/stop-media";
import { MODE_LABEL } from "@/lib/nav/directions";
import { filmySpotsForPlace, guideById, placeById, stopMode } from "@/lib/trip/lookup";
import { formatDuration } from "@/lib/trip/clock";
import type { Stop } from "@/lib/types";

interface StopCardProps {
  stop: Stop;
  /** Bigger treatment for the stop that is up next. */
  emphasis?: "normal" | "done";
  /** The stop before this one; same place means "you're already there". */
  previous?: Stop;
}

/** A stop: photo or icon, name, chips (time, cost, length, how), directions. Prose behind a tap. */
export function StopCard({ stop, emphasis = "normal", previous }: StopCardProps) {
  const alreadyThere = !!stop.placeId && previous?.placeId === stop.placeId;
  const place = placeById(stop.placeId);
  const image = getStopImage(stop);
  const { path, label } = getStopKindIcon(stop.kind);
  const mode = stopMode(stop);
  const guide = guideById(stop.transitGuideId);
  const filmy = alreadyThere ? [] : filmySpotsForPlace(stop.placeId).filter((f) => !f.planBOnly);

  if (emphasis === "done") {
    return (
      <div className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted">
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ember-500" fill="none" stroke="currentColor" strokeWidth={2.5}>
          <path d="m5 12 5 5 9-10" />
        </svg>
        <span className="truncate line-through decoration-sand-300">{stop.name}</span>
        {stop.time ? <span className="ml-auto shrink-0">{stop.time}</span> : null}
      </div>
    );
  }

  const chips = [
    stop.durationMin ? formatDuration(stop.durationMin) : null,
    stop.cost ?? null,
    mode !== "driving" ? MODE_LABEL[mode] : null,
  ].filter(Boolean) as string[];

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-surface p-3 sm:p-4">
      <div className="flex gap-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:h-20 sm:w-20">
          {image && !alreadyThere ? (
            <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ember-600">
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
                <path d={path} />
              </svg>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <h3 className="min-w-0 flex-1 basis-40 text-base font-extrabold leading-snug text-ink-900"><SplitTitle title={stop.name} detailClassName="text-[0.85em] text-muted" /></h3>
            {stop.time ? (
              <time className="min-w-0 text-sm font-bold text-ember-600">{stop.time}</time>
            ) : null}
          </div>
          <ul className="flex flex-wrap gap-1.5 text-sm font-bold">
            <li className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">{label}</li>
            {chips.map((chip) => (
              <li key={chip} className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">{chip}</li>
            ))}
            {filmy.length > 0 ? (
              <li className="rounded-md bg-glow-300/60 px-2 py-0.5 text-ink-900">
                Filmy: {filmy.map((f) => f.film).join(", ")}
              </li>
            ) : null}
            {stop.verify ? (
              <li className="verify-chip rounded-md px-2 py-0.5">Check before going</li>
            ) : null}
          </ul>
        </div>
      </div>

      {place && place.lat != null && place.lng != null && !alreadyThere && stop.kind !== "departure" ? (
        <DirectionsButtons target={place} mode={mode} />
      ) : null}

      {guide ? (
        <Link
          href={`/transit#${guide.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-pacific-100 px-3 text-sm font-bold text-pacific-700 hover:bg-pacific-100/70"
        >
          How to ride: {guide.title}
        </Link>
      ) : null}

      {stop.description || stop.source ? (
        <details className="group text-sm">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-bold text-muted hover:text-ink-800">
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="m9 6 6 6-6 6" />
            </svg>
            Details
          </summary>
          <div className="flex flex-col gap-2 pb-1 pl-5 leading-relaxed text-ink-800">
            {stop.description ? <p>{stop.description}</p> : null}
            {stop.source ? (
              <a href={stop.source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center text-pacific-500 underline">
                Source
              </a>
            ) : null}
          </div>
        </details>
      ) : null}
    </article>
  );
}
