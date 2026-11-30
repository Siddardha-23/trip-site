import { Card } from "@/components/ui/Card";
import { RouteMap } from "@/components/dashboard/RouteMap";
import { StatTiles } from "@/components/dashboard/StatTiles";
import { RouteLedger } from "@/components/dashboard/RouteLedger";
import { Countdown } from "@/components/countdown/Countdown";
import { TripProgress } from "@/components/countdown/TripProgress";
import { trip } from "@/lib/seed/trip-seed";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Hero: the title sits above an animated route map that draws itself
          from Phoenix to San Francisco — the trip at a glance, no reading. */}
      <section className="flex flex-col gap-4">
        <div className="bg-celebrate relative overflow-hidden rounded-3xl px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-glow-300/40 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-rose-400/40 blur-3xl"
          />
          <div className="relative flex flex-col gap-1">
            <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-medium uppercase tracking-wide">
              Our road trip
            </span>
            <h1 className="text-3xl font-semibold tracking-tight drop-shadow-sm sm:text-4xl">
              {trip.title}
            </h1>
            <p className="text-white/90">{trip.subtitle}</p>
          </div>

          {/* The route map, framed on a soft panel inside the hero. */}
          <div className="relative mt-5 rounded-2xl bg-white/85 p-3 shadow-inner backdrop-blur-sm sm:p-4">
            <RouteMap />
          </div>
        </div>

        {/* Icon stat tiles — the headline numbers, no prose. */}
        <StatTiles />

        <Card className="flex flex-col gap-4 bg-gradient-to-br from-sand-100 to-surface">
          <Countdown startDate={trip.startDate} endDate={trip.endDate} />
          <TripProgress
            startDate={trip.startDate}
            endDate={trip.endDate}
            nights={trip.nights}
          />
        </Card>
      </section>

      <RouteLedger />
    </div>
  );
}
