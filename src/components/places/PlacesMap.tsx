"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import route from "@/data/route-map.json";
import type { ChecklistItem } from "@/components/places/PlacesChecklist";

/** Map view of the places checklist: green = ticked, grey = not, ringed = in our plan. */

const BORDER = (route as unknown as { border: [number, number][] }).border;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const gurl = (q: string) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);

export default function PlacesMap({
  items,
  ticked,
  onToggle,
}: {
  items: ChecklistItem[];
  ticked: Set<string>;
  onToggle: (id: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fitted = useRef(false);
  const toggleRef = useRef(onToggle);

  useEffect(() => {
    toggleRef.current = onToggle;
  }, [onToggle]);

  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { scrollWheelZoom: false, zoomSnap: 0.5 });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 18,
      attribution: "Tiles &copy; Esri",
    }).addTo(map);
    L.polyline(BORDER, { color: "#c1121f", weight: 2.5, dashArray: "6 6", opacity: 0.85 })
      .bindTooltip("US–Mexico border (approximate, ±1 mi)", { sticky: true })
      .addTo(map);
    map.setView([35.5, -118.5], 6);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      fitted.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    const pts: [number, number][] = [];
    for (const i of items) {
      if (i.lat == null || i.lng == null) continue;
      const on = ticked.has(i.id);
      const icon = L.divIcon({
        className: "",
        html: `<div class="rm-dot${on ? " on" : ""}${i.cur ? " plan" : ""}"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const m = L.marker([i.lat, i.lng], { icon, title: i.name, zIndexOffset: on ? 500 : 0 }).addTo(layer);
      m.bindPopup(() => {
        const d = document.createElement("div");
        d.className = "rm-pop";
        const tags = [
          i.cur && `Our plan · ${i.cur.replace(/^D/, "Day ")}`,
          i.inDraft && `Draft · ${i.draft}`,
          i.border != null && `${i.border} mi to the border`,
        ]
          .filter(Boolean)
          .join(" · ");
        d.innerHTML =
          `<h3>${esc(i.name)}</h3>` +
          (tags ? `<p class="t">${esc(tags)}</p>` : "") +
          (i.note ? `<p>${esc(i.note)}</p>` : "") +
          `<div class="go"><button type="button" data-t>${ticked.has(i.id) ? "Untick" : "Tick"}</button>` +
          (i.q ? `<a class="ghost" href="${gurl(i.q)}" target="_blank" rel="noopener">Google Maps</a>` : "") +
          `</div>`;
        d.querySelector("[data-t]")?.addEventListener("click", () => {
          toggleRef.current(i.id);
          m.closePopup();
        });
        return d;
      }, { maxWidth: 320 });
      pts.push([i.lat, i.lng]);
    }
    if (!fitted.current && pts.length) {
      map.fitBounds(pts, { padding: [40, 40], maxZoom: 12 });
      fitted.current = true;
    }
  }, [items, ticked]);

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={el}
        role="region"
        aria-label="Places map"
        className="h-[60vh] min-h-[360px] w-full overflow-hidden rounded-xl border border-sand-200 bg-sand-100"
      />
      <p className="text-sm text-muted">
        Green = ticked, grey = not ticked, ringed = in our plan. The red dashed line is the US–Mexico border. Tap a pin to tick it or open it in Google Maps.
      </p>
    </div>
  );
}
