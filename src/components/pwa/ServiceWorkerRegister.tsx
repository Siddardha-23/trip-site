"use client";

import { useEffect } from "react";

/** Registers /sw.js in production so the plan opens with no signal. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      // Offline support is a bonus; the site works without it.
    });
  }, []);
  return null;
}
