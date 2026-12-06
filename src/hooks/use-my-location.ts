"use client";

import { useCallback, useEffect, useState } from "react";
import type { LatLng } from "@/lib/geo/distance";

export type LocationStatus = "idle" | "asking" | "on" | "denied" | "unavailable";

const CACHE_KEY = "trip:last-position";
const MAX_AGE_MS = 5 * 60_000;

interface CachedPosition extends LatLng {
  at: number;
}

function readCache(): LatLng | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedPosition;
    return Date.now() - cached.at < MAX_AGE_MS ? { lat: cached.lat, lng: cached.lng } : null;
  } catch {
    return null;
  }
}

/**
 * "Use my location", asked only when the person taps. Low accuracy first
 * (fast, cheap on battery), a 10s timeout, and a 5-minute cache so other pages
 * don't ask again. If permission was already granted, it refreshes silently.
 */
export function useMyLocation() {
  const [position, setPosition] = useState<LatLng | null>(null);
  const [status, setStatus] = useState<LocationStatus>("idle");

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return;
    }
    setStatus("asking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPosition(next);
        setStatus("on");
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ...next, at: Date.now() }));
        } catch {
          // Private mode: fine, just no cache.
        }
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: MAX_AGE_MS },
    );
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const cached = readCache();
      if (cached) {
        if (active) {
          setPosition(cached);
          setStatus("on");
        }
        return;
      }
      // Already granted earlier? Refresh without a prompt. Never prompt on load.
      try {
        const result = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
        if (active && result?.state === "granted") request();
      } catch {
        // Permissions API missing (older Safari): wait for a tap.
      }
    })();
    return () => {
      active = false;
    };
  }, [request]);

  return { position, status, request };
}
