"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import data from "@/data/route-map.json";

/**
 * Route by day: every stop of the plan on one map, roads coloured by day,
 * numbered pins, the US–Mexico border line and each stop's distance to it.
 * Ported from trip-plan-artifact/index.html. The data (road paths from OSRM,
 * border distances) is generated from the seed by
 * `node trip-plan-artifact/build-data.mjs`, which writes src/data/route-map.json.
 * Load this with next/dynamic and ssr: false: Leaflet needs `window`.
 */

interface RouteStop {
  id: string;
  alt: boolean;
  placeId: string;
  name: string;
  place: string;
  city: string;
  address?: string;
  lat: number;
  lng: number;
  time: string;
  kind: string;
  mode: string;
  cost: string;
  verify: boolean;
  description: string;
  source: string;
  also: { name: string; time: string; description: string }[];
  border: number | null;
}
interface RouteDay {
  n: number;
  date: string;
  title: string;
  lodging: string;
  sunset: string;
  stops: RouteStop[];
}
interface RouteSegment {
  day: number;
  from: string;
  to: string;
  drive: boolean;
  alt: boolean;
  mode: string;
  miles: number | null;
  minutes: number | null;
  line: [number, number][];
}
interface RouteData {
  border: [number, number][];
  days: RouteDay[];
  segments: RouteSegment[];
}

const T = data as unknown as RouteData;

const COLORS = ["#d9622b", "#0b84a5", "#d63a78", "#6a4c93", "#2a8f4e", "#c1121f", "#1d4f91"];
const color = (n: number) => COLORS[(n - 1) % COLORS.length];

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const fmtDate = (iso: string) =>
  new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}` : `${m} min`);
const fmtSunset = (hhmm: string) => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  return `${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")}pm`;
};

// Search text that Google Maps resolves to a named place (raw coordinates show as unnamed pins).
const gq = (s: RouteStop) => s.address || `${s.place}, ${s.city}`;
const gmaps = (s: RouteStop) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gq(s))}`;
const amaps = (s: RouteStop) => `https://maps.apple.com/?q=${encodeURIComponent(s.place)}&ll=${s.lat},${s.lng}`;
const gdir = (stops: RouteStop[]) => {
  const pts = stops.filter((s) => !s.alt).map(gq);
  const w = pts.slice(1, -1).slice(0, 9);
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pts[0])}&destination=${encodeURIComponent(pts[pts.length - 1])}${w.length ? `&waypoints=${encodeURIComponent(w.join("|"))}` : ""}&travelmode=driving`;
};
// Apple's unified Maps URL (iOS 18.4+ / macOS 15.4+): one waypoint= per stop.
const adir = (stops: RouteStop[]) => {
  const pts = stops.filter((s) => !s.alt).map((s) => `${s.lat},${s.lng}`);
  const w = pts.slice(1, -1).map((p) => `&waypoint=${p}`).join("");
  return `https://maps.apple.com/directions?source=${pts[0]}&destination=${pts[pts.length - 1]}${w}&mode=driving`;
};

// Number stops per day; an "Or:" alternative shares its main stop's number with a "b".
const LABELS: Record<string, string> = {};
const DAY_OF: Record<string, number> = {};
const BY_ID: Record<string, RouteStop> = {};
for (const d of T.days) {
  let n = 0;
  for (const s of d.stops) {
    LABELS[s.id] = s.alt ? `${n}b` : String(++n);
    DAY_OF[s.id] = d.n;
    BY_ID[s.id] = s;
  }
}
const SEG_INTO: Record<string, RouteSegment> = {};
for (const s of T.segments) if (!s.alt) SEG_INTO[s.to] = s;

const borderText = (m: number) => `${m < 1 ? "under 1" : m} mi from the Mexico border`;
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function popupHtml(s: RouteStop) {
  const d = T.days[DAY_OF[s.id] - 1];
  const also = s.also.map((x) => `<p><b>${esc(x.time)}</b> ${esc(x.name)}. ${esc(x.description)}</p>`).join("");
  return `<div class="rm-pop">
    <h3>${esc(s.name)}</h3>
    <p class="t">Day ${d.n} · ${esc(fmtDate(d.date))}${s.time ? ` · ${esc(s.time)}` : ""}${s.cost ? ` · ${esc(s.cost)}` : ""}${s.verify ? " · verify" : ""}</p>
    <p>${esc(s.description)}</p>${also}
    <p class="t">${esc(s.place)}, ${esc(s.city)}${s.border != null ? `<br>≈ ${borderText(s.border)}` : ""}</p>
    <div class="go"><a href="${gmaps(s)}" target="_blank" rel="noopener">Google Maps</a><a class="ghost" href="${amaps(s)}" target="_blank" rel="noopener">Apple Maps</a>${s.source ? `<a class="ghost" href="${esc(s.source)}" target="_blank" rel="noopener">Source</a>` : ""}</div>
  </div>`;
}

const dayFromHash = () => {
  const m = window.location.hash.match(/^#day-(\d)$/);
  return m ? +m[1] : 0;
};

export default function DayRouteMap() {
  const [day, setDay] = useState<number>(dayFromHash);
  const [active, setActive] = useState<string | null>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const linesRef = useRef<{ s: RouteSegment; line: L.Polyline; casing: L.Polyline }[]>([]);
  const markersRef = useRef<Record<string, L.Marker>>({});

  // Build the map once.
  useEffect(() => {
    if (!mapEl.current) return;
    const map = L.map(mapEl.current, { scrollWheelZoom: false });
    // Esri tiles: no key needed.
    const streets = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors",
    }).addTo(map);
    const topo = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri and its data providers",
    });
    const sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics",
    });
    L.control.layers({ Map: streets, Terrain: topo, Satellite: sat }, undefined, { position: "topright" }).addTo(map);
    L.control.scale({ imperial: true, metric: false }).addTo(map);
    const legend = new L.Control({ position: "bottomright" });
    legend.onAdd = () => {
      const el = L.DomUtil.create("div", "rm-legend");
      el.innerHTML = "<div><i></i>Drive</div><div><i class=d></i>Walk or transit</div><div><i class=b></i>US–Mexico border (approx.)</div>";
      return el;
    };
    legend.addTo(map);

    L.polyline(T.border, { color: "#c1121f", weight: 2.5, dashArray: "6 6", opacity: 0.85 })
      .bindTooltip("US–Mexico border (approximate, ±1 mi)", { sticky: true })
      .addTo(map);

    linesRef.current = T.segments.map((s) => {
      const casing = L.polyline(s.line, { color: "#fff", weight: s.drive ? 7 : 5, opacity: 0.9, interactive: false });
      const line = L.polyline(s.line, {
        color: color(s.day),
        weight: s.drive ? 4 : 3,
        dashArray: s.alt ? "2 7" : s.drive ? undefined : "8 7",
        lineCap: "round",
      });
      const a = BY_ID[s.from];
      const b = BY_ID[s.to];
      line.bindTooltip(
        `Day ${s.day} · ${esc(a.place)} → ${esc(b.place)}${s.miles != null && s.minutes != null ? ` · ${s.miles} mi, ~${fmtMin(s.minutes)} free-flow` : ` · ${esc(s.mode)}`}`,
        { sticky: true },
      );
      line.on("click", () => setDay(s.day));
      L.layerGroup([casing, line]).addTo(map);
      return { s, line, casing };
    });

    const markers: Record<string, L.Marker> = {};
    for (const d of T.days) {
      for (const s of d.stops) {
        const icon = L.divIcon({
          className: "",
          html: `<div class="rm-pin" style="--c:${color(d.n)}">${LABELS[s.id]}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        });
        const m = L.marker([s.lat, s.lng], { icon, title: `Day ${d.n} · ${s.name}`, riseOnHover: true }).addTo(map);
        m.bindPopup(() => popupHtml(s), { maxWidth: 320, autoPanPaddingTopLeft: [20, 60] });
        m.on("click", () => setActive(s.id));
        markers[s.id] = m;
      }
    }
    markersRef.current = markers;
    map.fitBounds(L.latLngBounds(T.segments.flatMap((s) => s.line)), { padding: [30, 30] });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Highlight the chosen day (0 = all days) and fit the map to it.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    for (const { s, line, casing } of linesRef.current) {
      const on = !day || s.day === day;
      line.setStyle({ opacity: on ? 1 : 0.25 });
      casing.setStyle({ opacity: on ? 0.9 : 0 });
      if (on) line.bringToFront();
    }
    for (const d of T.days) {
      for (const s of d.stops) {
        const mk = markersRef.current[s.id];
        mk.getElement()?.firstElementChild?.classList.toggle("dim", !!day && d.n !== day);
        mk.setZIndexOffset(!day || d.n === day ? 1000 : 0);
      }
    }
    const pts: L.LatLngExpression[] = day
      ? T.days[day - 1].stops.map((s) => [s.lat, s.lng] as [number, number])
      : T.segments.flatMap((s) => [s.line[0], s.line[s.line.length - 1]]);
    map.flyToBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 14, duration: reduceMotion() ? 0 : 0.8 });
    const h = day ? `#day-${day}` : "";
    if (window.location.hash !== h) window.history.replaceState(null, "", window.location.pathname + window.location.search + h);
  }, [day]);

  function focusStop(id: string) {
    const map = mapRef.current;
    const s = BY_ID[id];
    if (!map || !s) return;
    setActive(id);
    map.flyTo([s.lat, s.lng], Math.max(map.getZoom(), 13), { duration: reduceMotion() ? 0 : 0.6 });
    map.once("moveend", () => markersRef.current[id]?.openPopup());
    mapEl.current?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "nearest" });
  }

  const shown = day ? T.days.filter((d) => d.n === day) : T.days;

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Pick a day" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {[0, ...T.days.map((d) => d.n)].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={day === n}
            onClick={() => setDay(n)}
            className={`flex min-h-11 flex-none items-center gap-2 rounded-full border px-4 text-sm font-bold ${
              day === n ? "border-ink-900 bg-ink-900 text-white" : "border-sand-200 bg-surface text-ink-900"
            }`}
          >
            {n > 0 && <span className="h-2.5 w-2.5 rounded-full" style={{ background: color(n) }} aria-hidden />}
            {n ? `Day ${n}` : "All days"}
          </button>
        ))}
      </nav>

      <div
        ref={mapEl}
        role="region"
        aria-label="Route map"
        className="h-[58vh] min-h-[360px] w-full overflow-hidden rounded-xl border border-sand-200 bg-sand-100"
      />

      <div className="flex flex-col gap-3">
        {shown.map((d) => {
          const closest = Math.min(...d.stops.map((s) => s.border ?? Infinity));
          return (
            <section key={d.n} className="rounded-xl border border-sand-200 bg-surface p-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="rounded-md px-2 py-0.5 text-sm font-extrabold text-white" style={{ background: color(d.n) }}>
                  Day {d.n}
                </span>
                <h2 className="flex-1 text-lg font-extrabold leading-snug text-ink-900">{d.title}</h2>
              </div>
              <p className="mt-1.5 text-sm text-muted">
                {fmtDate(d.date)}
                {d.sunset && ` · sunset ${fmtSunset(d.sunset)}`}
                {d.lodging && ` · sleep: ${d.lodging}`}
                {Number.isFinite(closest) && ` · closest stop to the border: ${closest} mi`}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4 text-sm font-bold">
                <a href={gdir(d.stops)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center underline underline-offset-2" style={{ color: color(d.n) }}>
                  Open the day in Google Maps
                </a>
                <a href={adir(d.stops)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center underline underline-offset-2" style={{ color: color(d.n) }}>
                  Apple Maps
                </a>
              </div>
              <ol className="mt-3 flex flex-col">
                {d.stops.map((s) => {
                  const leg = SEG_INTO[s.id];
                  const showLeg = leg && leg.day === d.n;
                  return (
                    <li key={s.id}>
                      {showLeg && (
                        <p className="py-0.5 pl-10 text-sm text-muted">
                          ↓ {leg.miles != null && leg.minutes != null ? `${leg.miles} mi · ~${fmtMin(leg.minutes)} free-flow` : leg.mode}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => focusStop(s.id)}
                        className={`-mx-1.5 grid w-[calc(100%+0.75rem)] grid-cols-[30px_minmax(0,1fr)] gap-2.5 rounded-lg px-1.5 py-2 text-left hover:bg-sand-100 ${
                          active === s.id ? "bg-sand-100" : ""
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-[26px] w-[26px] items-center justify-center rounded-full text-xs font-extrabold ${s.alt ? "bg-surface" : "text-white"}`}
                          style={s.alt ? { color: color(d.n), boxShadow: `inset 0 0 0 2px ${color(d.n)}` } : { background: color(d.n) }}
                        >
                          {LABELS[s.id]}
                        </span>
                        <span>
                          <strong className="block text-base font-bold leading-snug text-ink-900">
                            {s.name}
                            {s.verify && (
                              <span className="ml-1.5 inline-block rounded bg-glow-300/60 px-1.5 text-xs font-bold text-ink-900">verify</span>
                            )}
                          </strong>
                          <small className="block text-sm text-muted">
                            {s.time}
                            {s.cost && ` · ${s.cost}`}
                            {s.border != null && (
                              <>
                                {" · "}
                                <span className={s.border < 10 ? "font-bold text-red-700" : ""}>{borderText(s.border)}</span>
                              </>
                            )}
                          </small>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
