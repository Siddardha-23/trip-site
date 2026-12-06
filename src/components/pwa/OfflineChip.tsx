"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const SYNC_KEY = "trip:last-synced";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** "Offline · synced 9:42" when there's no signal; nothing when online. */
export function OfflineChip() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const [synced, setSynced] = useState<string | null>(null);

  useEffect(() => {
    if (online) {
      const stamp = new Date().toISOString();
      localStorage.setItem(SYNC_KEY, stamp);
      return;
    }
    const stamp = localStorage.getItem(SYNC_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a browser-only value after going offline
    setSynced(
      stamp
        ? new Date(stamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
        : null,
    );
  }, [online]);

  if (online) return null;
  return (
    <span role="status" className="rounded-md bg-rose-400 px-2.5 py-1 text-xs font-extrabold text-white">
      Offline{synced ? ` · synced ${synced}` : ""}
    </span>
  );
}
