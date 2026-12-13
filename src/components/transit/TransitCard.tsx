import { DirectionsButtons } from "@/components/places/DirectionsButtons";
import { placeById } from "@/lib/trip/lookup";
import type { TransitGuide } from "@/lib/types";

/** A first-timer step card: when to use it, fare + payment chips, numbered steps. */
export function TransitCard({ guide, open = false }: { guide: TransitGuide; open?: boolean }) {
  const to = placeById(guide.toPlaceId);
  return (
    <details
      id={guide.id}
      open={open}
      className="group scroll-mt-24 rounded-xl border border-pacific-500/25 bg-surface"
    >
      <summary className="flex min-h-14 cursor-pointer list-none flex-col gap-1 p-4">
        <span className="flex items-center justify-between gap-2">
          <span className="text-base font-extrabold text-ink-900">{guide.title}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-pacific-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
        <span className="text-sm text-muted">{guide.when}</span>
        <span className="mt-1 flex flex-wrap gap-1.5 text-sm font-bold">
          <span className="rounded-md bg-pacific-100 px-2 py-0.5 text-pacific-700">{guide.fare}</span>
          <span className="rounded-md bg-pacific-100 px-2 py-0.5 text-pacific-700">{guide.payWith}</span>
          {guide.verify ? <span className="verify-chip rounded-md px-2 py-0.5">Check closer to the date</span> : null}
        </span>
      </summary>
      <div className="flex flex-col gap-4 border-t border-sand-200 p-4">
        <ol className="flex flex-col gap-3">
          {guide.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-800">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pacific-500 text-sm font-extrabold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        {guide.gotchas && guide.gotchas.length > 0 ? (
          <ul className="flex flex-col gap-1.5 rounded-lg bg-sand-100 p-3 text-sm text-ink-800">
            {guide.gotchas.map((g, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="font-extrabold text-rose-500">!</span>
                <span>{g}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {to && to.lat != null ? <DirectionsButtons target={to} mode={guide.mode} /> : null}
        {guide.sources.length > 0 ? (
          <p className="flex flex-wrap gap-x-3 text-sm text-muted">
            {guide.sources.map((src, i) => (
              <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">
                Source {i + 1}
              </a>
            ))}
          </p>
        ) : null}
      </div>
    </details>
  );
}
