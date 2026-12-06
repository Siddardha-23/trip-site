// Offline support for the trip site. Hand-written, no build step.
// Pages and their data: network first, cached copy when there's no signal.
// Static build assets and photos: cache first (they're content-hashed / stable).
const VERSION = "trip-v2";
const PAGES = [
  "/",
  "/itinerary",
  "/itinerary/1",
  "/itinerary/2",
  "/itinerary/3",
  "/itinerary/4",
  "/itinerary/5",
  "/itinerary/6",
  "/itinerary/7",
  "/map",
  "/drive",
  "/transit",
  "/bookings",
  "/logistics",
  "/money",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => Promise.allSettled(PAGES.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.hostname === "upload.wikimedia.org" ||
    /\.(png|jpg|jpeg|webp|svg|woff2|ico)$/.test(url.pathname)
  );
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    const cache = await caches.open(VERSION);
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(VERSION);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") {
      const home = await caches.match("/");
      if (home) return home;
    }
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Never cache the editor/mutation API or Supabase traffic.
  if (url.pathname.startsWith("/api/") || url.hostname.endsWith("supabase.co")) return;
  if (url.origin !== self.location.origin && url.hostname !== "upload.wikimedia.org") return;
  event.respondWith(isStaticAsset(url) ? cacheFirst(request) : networkFirst(request));
});
