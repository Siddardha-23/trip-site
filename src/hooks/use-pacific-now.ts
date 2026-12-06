"use client";

import { useEffect, useState } from "react";
import { readNowOverride, toPacific, type PacificNow } from "@/lib/trip/clock";

/**
 * Current Pacific time, refreshed every 30s. Null on the server and first
 * client render so static HTML never disagrees with the browser clock.
 */
export function usePacificNow(intervalMs = 30_000): PacificNow | null {
  const [now, setNow] = useState<PacificNow | null>(null);
  useEffect(() => {
    const override = readNowOverride(window.location.search);
    const tick = () => setNow(override ?? toPacific(new Date()));
    tick();
    if (override) return;
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
