import { departLabel, legDirectionsUrl, shortPlace, type PlacedLeg } from "@/lib/trip/legs";

/**
 * A drive between stops, shown in the day's timeline at the moment the group
 * leaves: "~12:50pm · Leave San Diego → Griffith Observatory, LA".
 */
export function DriveLegCard({ placed }: { placed: PlacedLeg }) {
  const { leg, checkOut, moving } = placed;
  const time = departLabel(leg.departTime);
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-ink-900 p-4 text-white">
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 17h14M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M3 17v-5l2-5h14l2 5v5" />
          </svg>
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-bold text-glow-300">
            {time ? `Leave ${time}` : "Drive"}
            {moving ? " · moving to the next city" : ""}
          </p>
          <p className="font-display text-lg font-extrabold leading-snug">
            {shortPlace(leg.from)} <span aria-label="to">→</span> {shortPlace(leg.to)}
          </p>
          {checkOut ? <p className="text-sm text-white/80">Check out first. Bags ride in the van, nothing left visible.</p> : null}
        </div>
      </div>
      <ul className="flex flex-wrap gap-2 text-sm font-bold">
        <li className="rounded-md bg-white/15 px-2.5 py-1">{leg.miles} mi</li>
        <li className="rounded-md bg-white/15 px-2.5 py-1">{leg.driveTime}</li>
      </ul>
      {leg.notes ? <p className="text-sm leading-relaxed text-white/80">{leg.notes}</p> : null}
      <a
        href={legDirectionsUrl(leg)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-white px-4 text-sm font-extrabold text-ink-900"
      >
        Navigate to {shortPlace(leg.to)}
      </a>
    </div>
  );
}
