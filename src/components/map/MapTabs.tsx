"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { MapSection } from "@/components/map/MapSection";

// Leaflet needs the browser, so the route map loads on the client only.
const DayRouteMap = dynamic(() => import("@/components/map/DayRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[58vh] min-h-[360px] items-center justify-center rounded-xl border border-sand-200 bg-sand-100 text-base text-muted">
      Loading the route map…
    </div>
  ),
});

const TABS = [
  { key: "route", label: "Route by day" },
  { key: "places", label: "All places · directions" },
] as const;

/**
 * Map page views: the day-by-day route (roads, numbered stops, the border line)
 * and the existing live map of every place with Drive / Walk / Transit.
 */
export function MapTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("route");
  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Map view" className="flex w-max max-w-full gap-1 rounded-xl bg-sand-200 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`min-h-11 rounded-lg px-4 text-sm font-bold ${
              tab === t.key ? "bg-surface text-ink-900 shadow-sm" : "text-ink-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "route" ? <DayRouteMap /> : <MapSection />}
    </div>
  );
}
