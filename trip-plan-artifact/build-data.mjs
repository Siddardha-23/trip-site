// Builds trip-data.js (current plan, from the repo's seed) and draft-data.js
// (the hand-written draft in draft-plan.mjs) for the map page. Re-run after
// either plan changes:
//
//   node trip-plan-artifact/build-data.mjs
//
// Reads src/lib/seed/trip-seed.ts (TypeScript types stripped on the fly), puts
// every planned stop in day order, and asks the public OSRM server for the real
// road path of each driving stretch. Road paths are cached in route-cache.json
// so re-runs only fetch stretches that changed.

import { readFileSync, writeFileSync, mkdtempSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { draft } from "./draft-plan.mjs";
import { BORDER, borderMiles } from "./border.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

// --- load the seed ----------------------------------------------------------
const ts = readFileSync(join(root, "src/lib/seed/trip-seed.ts"), "utf8");
const js = ts
  .replace(/^import type[\s\S]*?;\n/m, "")
  .replace(/^export const (\w+)\s*:\s*[^=\n]+=/gm, "export const $1 =");
const tmp = join(mkdtempSync(join(tmpdir(), "trip-seed-")), "seed.mjs");
writeFileSync(tmp, js);
const { trip, places } = await import(pathToFileURL(tmp).href);
const placeById = Object.fromEntries(places.map((p) => [p.id, p]));

// --- road-shaping points ----------------------------------------------------
// OSRM can't avoid tolls, so pin the San Diego -> LA drive to I-5 through
// Irvine (the plan says "I-5 north, not SR-73"). Key: "fromId>toId".
const VIA = {
  "torrey-pines-gliderport>griffith-observatory": [[33.6575, -117.7475]], // I-5 at Irvine
};
// The seed's coordinates for some places are off (the seed is frozen, so the
// map corrects them here). The dunes pin was ~3 mi west of the sand, on flat
// gravel with no road; this is the Old Plank Road / Grays Well Rd access off
// I-8 exit 156, checked on satellite imagery, where the dunes start.
const FIX = {
  "imperial-dunes": [32.7102, -114.9243],
  // Day 1 starts at home in Tempe (the label stays generic; no street address in the data).
  "phoenix": [33.4096, -111.9194],
};
const LABEL = { phoenix: { place: "Home · Tempe, AZ", city: "Tempe, AZ", name: "Leave home (Tempe)", address: "Tempe, AZ" } };
const SNAP = {};
const at = (s) => SNAP[s.placeId] || [s.lat, s.lng];

// --- days and stops ---------------------------------------------------------
const days = trip.days.map((d) => {
  const stops = [];
  for (const s of d.stops) {
    const p = s.placeId && placeById[s.placeId];
    if (!p) continue; // e.g. "Rest, then dinner" has no fixed place
    const prev = stops[stops.length - 1];
    if (prev && prev.placeId === p.id) {
      // Same place twice in a row (La Jolla Cove + lunch, SFO return + AirTrain): merge.
      prev.also.push({ name: s.name, time: s.time, description: s.description });
      continue;
    }
    stops.push({
      id: s.id,
      alt: /^Or:/i.test(s.name),
      placeId: p.id,
      // The label renames only the Day 1 departure; Jan 1's "Home in Tempe" keeps its own name.
      name: s.kind === "departure" && s.id.startsWith("stop-1-") ? LABEL[p.id]?.name ?? s.name : s.name,
      place: LABEL[p.id]?.place ?? p.name,
      city: LABEL[p.id]?.city ?? p.city,
      address: LABEL[p.id]?.address ?? p.address ?? "",
      lat: FIX[p.id]?.[0] ?? p.lat,
      lng: FIX[p.id]?.[1] ?? p.lng,
      time: s.time || "",
      kind: s.kind,
      mode: s.mode,
      cost: s.cost || "",
      verify: !!s.verify,
      description: s.description || "",
      source: s.source || "",
      also: [],
    });
  }
  return {
    n: d.dayNumber,
    date: d.date,
    weekday: d.weekday,
    title: d.title,
    summary: d.summary,
    overnight: d.overnight || "",
    lodging: d.lodging?.area || "",
    sunset: d.sunset || "",
    legs: (d.legs || []).map((l) => ({ from: l.from, to: l.to, miles: l.miles, driveTime: l.driveTime })),
    planB: d.planB ? { title: d.planB.title, trigger: d.planB.trigger, steps: d.planB.steps } : null,
    stops,
  };
});

// --- road geometry from OSRM (cached) ----------------------------------------
const cachePath = join(here, "route-cache.json");
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : {};

// Douglas-Peucker in degrees; fine at this scale.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ay, ax] = pts[a], [by, bx] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-12;
    let max = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * (pts[i][1] - ax) - dx * (pts[i][0] - ay)) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

async function road(from, to) {
  const via = VIA[`${from.placeId}>${to.placeId}`] || [];
  const pts = [at(from), ...via, at(to)];
  const key = pts.map((p) => p.join(",")).join(";");
  if (cache[key]) return cache[key];
  const coords = pts.map(([la, ln]) => `${ln},${la}`).join(";");
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(url).catch(() => null);
    if (r && r.ok) {
      const j = await r.json();
      const rt = j.routes[0];
      // Simplify (~15 m) and round to 5 decimals to keep the file small.
      const line = simplify(rt.geometry.coordinates.map(([ln, la]) => [la, ln]), 0.00015)
        .map(([la, ln]) => [+la.toFixed(5), +ln.toFixed(5)]);
      cache[key] = { miles: +(rt.distance / 1609.34).toFixed(1), minutes: Math.round(rt.duration / 60), line };
      await new Promise((res) => setTimeout(res, 400)); // be polite to the demo server
      return cache[key];
    }
    await new Promise((res) => setTimeout(res, 1500 * (attempt + 1)));
  }
  throw new Error(`OSRM failed for ${from.place} -> ${to.place}`);
}


async function emit(days, file, globalName, extra = {}) {
  for (const d of days) for (const s of d.stops) s.border = Math.round(borderMiles(s.lat, s.lng));
  // Each day starts where the last one ended (the hotel area is near the last stop).
  // A stop marked alt ("Or: ...") branches from the same stop as the one before it
  // and rejoins at the next one.
  const segments = [];
  let last = [];
  for (const d of days) {
    d.stops.forEach((s, i) => {
      const from = s.alt ? (segments.length ? last.prevFrom : []) : last;
      for (const f of from) {
        if (!(f.lat === s.lat && f.lng === s.lng)) {
          segments.push({ day: d.n, from: f, to: s, drive: s.mode === "driving", alt: s.alt });
        }
      }
      if (s.alt) last = [...last, s];
      else { const prev = last; last = [s]; last.prevFrom = prev; }
    });
  }


  for (const seg of segments) {
    if (seg.drive) {
      const r = await road(seg.from, seg.to);
      seg.line = [[seg.from.lat, seg.from.lng], ...r.line, [seg.to.lat, seg.to.lng]];
      seg.miles = r.miles;
      seg.minutes = r.minutes;
    } else {
      seg.line = [[seg.from.lat, seg.from.lng], [seg.to.lat, seg.to.lng]];
    }
  }
  writeFileSync(cachePath, JSON.stringify(cache));

  const out = {
    title: extra.title,
    subtitle: extra.subtitle,
    builtFrom: extra.builtFrom,
    border: BORDER,
    days,
    segments: segments.map((s) => ({
      day: s.day,
      from: s.from.id,
      to: s.to.id,
      drive: s.drive,
      alt: !!s.alt,
      mode: s.to.mode,
      miles: s.miles ?? null,
      minutes: s.minutes ?? null,
      line: s.line,
    })),
  };
  writeFileSync(join(here, file), `// Generated by build-data.mjs from ${out.builtFrom}. Do not edit by hand.\nwindow.${globalName} = ${JSON.stringify(out)};\n`);
  console.log(`\n== ${file}: days ${days.length}, stops ${days.reduce((a, d) => a + d.stops.length, 0)}, segments ${segments.length}`);
  for (const s of segments) console.log(`D${s.day} ${s.drive ? "drive" : s.to.mode.padEnd(5)} ${s.from.place} -> ${s.to.place}${s.miles != null ? ` · ${s.miles} mi, ${s.minutes} min` : ""}`);
  return out;
}

const siteMap = await emit(days, "trip-data.js", "TRIP", { title: trip.title, subtitle: trip.subtitle, builtFrom: "src/lib/seed/trip-seed.ts" });
// The website's "Route by day" map reads the same data (src/components/map/DayRouteMap.tsx).
mkdirSync(join(here, "..", "src", "data"), { recursive: true });
writeFileSync(join(here, "..", "src", "data", "route-map.json"), JSON.stringify(siteMap));
console.log("\nwrote src/data/route-map.json");

// --- the draft plan (hand-written in draft-plan.mjs) ---------------------------
const draftDays = draft.days.map((d) => ({
  ...d,
  legs: [],
  stops: d.stops.map((s) => ({ ...s, alt: /^Or:/i.test(s.name) })),
}));
await emit(draftDays, "draft-data.js", "TRIP_DRAFT", { title: draft.title, subtitle: draft.blurb, builtFrom: "trip-plan-artifact/draft-plan.mjs" });
