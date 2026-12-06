"use client";

import { useCallback, useSyncExternalStore } from "react";

// "Who are you?" for this phone. Stored locally only (never sent anywhere
// except as the payer/sharer on expenses the person chooses to log).
const KEY = "trip-me";
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** The person id this phone belongs to, or null until they pick. */
export function useMe(): [string | null, (id: string | null) => void] {
  const me = useSyncExternalStore(subscribe, read, () => null);
  const setMe = useCallback((id: string | null) => {
    try {
      if (id) window.localStorage.setItem(KEY, id);
      else window.localStorage.removeItem(KEY);
    } catch {
      // Private mode: the choice just won't persist.
    }
    listeners.forEach((l) => l());
  }, []);
  return [me, setMe];
}
