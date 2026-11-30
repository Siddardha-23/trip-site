import { trip } from "@/lib/seed/trip-seed";

/** A compact icon + value + label tile. Visual-first: the number leads. */
interface Tile {
  /** SVG path(s) on a 0 0 24 24 viewBox. */
  icon: string;
  value: string;
  label: string;
}

function buildTiles(): Tile[] {
  const baseCount = trip.days.filter((d) => d.overnight).length;
  return [
    {
      icon: "M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
      value: `${baseCount}`,
      label: "overnight bases",
    },
    {
      icon: "M12 7v5l3 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
      value: `${trip.nights}`,
      label: "nights",
    },
    {
      icon: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM22 19v-1a4 4 0 0 0-3-3.87M16 5.13A4 4 0 0 1 16 13",
      value: `${trip.travelerCount}`,
      label: "friends",
    },
    {
      icon: "M5 17a2 2 0 1 0 0 .01M19 17a2 2 0 1 0 0 .01M3 17h-.5v-4l2-5h11l3 4h2a1 1 0 0 1 1 1v4H21M7 17h10",
      value: `~${trip.totalIntercityMiles.toLocaleString()}`,
      label: "miles",
    },
    {
      icon: "M12 7v5l3 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
      value: `~${trip.totalDrivingHours}h`,
      label: "driving",
    },
    {
      icon: "M8 3v4M16 3v4M4 9h16M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z",
      value: "Dec 27",
      label: "we leave",
    },
  ];
}

export function StatTiles() {
  const tiles = buildTiles();
  return (
    <dl className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {tiles.map((t, i) => (
        <div
          key={t.label}
          className="rise-in flex flex-col items-center gap-1 rounded-2xl border border-[color:var(--border)] bg-surface p-3 text-center shadow-sm"
          style={{ animationDelay: `${i * 0.06}s` }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-ember-500"
            aria-hidden
          >
            <path d={t.icon} />
          </svg>
          <dd className="text-lg font-semibold leading-none text-ink-900">
            {t.value}
          </dd>
          <dt className="text-[10px] uppercase tracking-wide text-muted">
            {t.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}
