"use client";

import dynamic from "next/dynamic";

// Reads ticks from localStorage on first render, so it renders on the client only.
const PlacesChecklist = dynamic(() => import("@/components/places/PlacesChecklist"), {
  ssr: false,
  loading: () => <p className="text-base text-muted">Loading the checklist…</p>,
});

export function PlacesChecklistLoader() {
  return <PlacesChecklist />;
}
