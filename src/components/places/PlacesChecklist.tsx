"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import data from "@/data/places-checklist.json";

/**
 * The places checklist, ported from trip-plan-artifact/places-checklist.html.
 * Items come from trip-plan-artifact/checklist-data.mjs via
 * `node trip-plan-artifact/build-checklist.mjs` (writes src/data/places-checklist.json).
 * Ticks and added places are saved in this browser only (localStorage), so
 * each friend keeps their own list. Load with ssr: false: it reads localStorage
 * on first render.
 */

export interface ChecklistItem {
  id: string;
  sec: number;
  grp: string;
  name: string;
  note: string;
  cur: string;
  inDraft: boolean;
  opt: boolean;
  draft: string;
  list: boolean;
  food: boolean;
  book: boolean;
  hrs: string;
  border: number | null;
  lat: number | null;
  lng: number | null;
  approx: boolean;
  q: string;
  custom?: boolean;
}
interface ChecklistData {
  sections: { title: string; note: string }[];
  items: ChecklistItem[];
}

const DATA = data as unknown as ChecklistData;
const KEY = "tripPlacesChecklist.v1";
const inPlan = (i: ChecklistItem) => !!i.cur;
const DEFAULT_TICKED = DATA.items.filter((i) => inPlan(i) || i.inDraft).map((i) => i.id);

type Filter = "all" | "plan" | "draft" | "ticked" | "unticked";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "plan", label: "In our plan" },
  { key: "draft", label: "In the draft" },
  { key: "ticked", label: "Ticked" },
  { key: "unticked", label: "Not ticked" },
];

const PlacesMap = dynamic(() => import("@/components/places/PlacesMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] min-h-[360px] items-center justify-center rounded-xl border border-sand-200 bg-sand-100 text-muted">
      Loading the map…
    </div>
  ),
});

export const gurl = (q: string) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const gdir = (qs: string[]) =>
  "https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=" +
  encodeURIComponent(qs[0]) +
  "&destination=" +
  encodeURIComponent(qs[qs.length - 1]) +
  (qs.length > 2 ? "&waypoints=" + encodeURIComponent(qs.slice(1, -1).join("|")) : "");

function load(): { ticked: string[]; custom: ChecklistItem[] } {
  try {
    const st = JSON.parse(window.localStorage.getItem(KEY) || "{}");
    return { ticked: Array.isArray(st.ticked) ? st.ticked : DEFAULT_TICKED, custom: Array.isArray(st.custom) ? st.custom : [] };
  } catch {
    return { ticked: DEFAULT_TICKED, custom: [] };
  }
}

const dayOf = (cur: string) => cur.replace(/^D/, "Day ");

export function Chips({ i }: { i: ChecklistItem }) {
  const chip = "max-w-full break-words rounded-full border px-2 py-0.5 text-xs font-semibold";
  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {i.cur && <span className={`${chip} border-ember-500 bg-ember-500 text-white`}>✓ Our plan · {dayOf(i.cur)}</span>}
      {i.inDraft && <span className={`${chip} border-pacific-500 text-pacific-700`}>Draft · {i.draft}</span>}
      {!i.inDraft && i.opt && <span className={`${chip} border-pacific-500 text-pacific-700`}>Draft option · {i.draft}</span>}
      {i.list && <span className={`${chip} border-sand-300 text-muted`}>Your list</span>}
      {i.custom && <span className={`${chip} border-sand-300 text-muted`}>Added by you</span>}
      {i.food && <span className={`${chip} border-sand-300 text-muted`}>Food</span>}
      {i.book && <span className={`${chip} border-rose-500 text-rose-500`}>Book ahead</span>}
      {i.hrs && <span className={`${chip} border-red-700 text-red-700`}>{i.hrs}</span>}
      {i.approx && <span className={`${chip} border-sand-300 text-muted`}>pin is approximate</span>}
      {i.border != null && (
        <span
          className={`${chip} ${i.border < 10 ? "border-red-700 font-bold text-red-700" : i.border < 20 ? "border-rose-500 text-rose-500" : "border-sand-300 text-muted"}`}
        >
          {i.border} mi to border
        </span>
      )}
    </div>
  );
}

export default function PlacesChecklist() {
  const [state, setState] = useState(load);
  const ticked = useMemo(() => new Set(state.ticked), [state.ticked]);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "map">("list");
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const all = useMemo(() => [...DATA.items, ...state.custom.map((c) => ({ ...c, custom: true }))], [state.custom]);

  function save(next: { ticked: string[]; custom: ChecklistItem[] }) {
    setState(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode: ticks last for this visit only */
    }
  }
  const toggle = (id: string) =>
    save({ ...state, ticked: ticked.has(id) ? state.ticked.filter((x) => x !== id) : [...state.ticked, id] });

  const q = query.trim().toLowerCase();
  const visible = (i: ChecklistItem) => {
    const t = ticked.has(i.id);
    let ok =
      filter === "all" ||
      (filter === "plan" && inPlan(i)) ||
      (filter === "draft" && i.inDraft) ||
      (filter === "ticked" && t) ||
      (filter === "unticked" && !t);
    if (ok && q) ok = `${i.name} ${i.note} ${i.grp}`.toLowerCase().includes(q);
    return ok;
  };

  function addCustom(sec: number) {
    const name = (drafts[sec] || "").trim();
    if (!name) return;
    const id = "custom-" + Date.now();
    const item: ChecklistItem = {
      id, sec, grp: "", name, note: "", cur: "", inDraft: false, opt: false, draft: "", list: false, food: false,
      book: false, hrs: "", border: null, lat: null, lng: null, approx: false, q: name,
    };
    save({ ticked: [...state.ticked, id], custom: [...state.custom, item] });
    setDrafts({ ...drafts, [sec]: "" });
  }
  function removeCustom(id: string) {
    save({ ticked: state.ticked.filter((x) => x !== id), custom: state.custom.filter((c) => c.id !== id) });
  }
  function routeSection(sec: number) {
    const qs = all.filter((i) => i.sec === sec && ticked.has(i.id) && i.q).map((i) => i.q);
    if (qs.length < 2) return flash("Tick at least two places in this section first");
    if (qs.length > 10) flash("Google Maps allows 10 stops: using the first 10 ticked");
    window.open(gdir(qs.slice(0, 10)), "_blank", "noopener");
  }
  function flash(m: string) {
    setMsg(m);
    window.setTimeout(() => setMsg(null), 2200);
  }
  function reset() {
    if (!window.confirm("Reset ticks to our plan and the draft? Places you added stay on the list.")) return;
    save({ ...state, ticked: [...DEFAULT_TICKED, ...state.custom.map((c) => c.id)] });
  }
  function copy() {
    let out = "";
    DATA.sections.forEach((s, n) => {
      const its = all.filter((i) => i.sec === n && ticked.has(i.id));
      if (its.length) out += s.title + "\n" + its.map((i) => "  - " + i.name + (i.cur ? ` (${dayOf(i.cur)})` : "")).join("\n") + "\n\n";
    });
    out = out.trim() || "(nothing ticked)";
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(out).then(
        () => flash("Copied the ticked list"),
        () => setCopied(out),
      );
    } else {
      setCopied(out);
    }
  }

  const total = all.filter((i) => ticked.has(i.id)).length;
  const btn = "min-h-11 rounded-lg border border-sand-200 bg-surface px-3 text-sm font-bold text-ink-900";

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-0 z-10 -mx-5 flex flex-col gap-2 border-b border-sand-200 bg-background/95 px-5 py-3 backdrop-blur">
        <div className="flex flex-wrap gap-2">
          <div role="tablist" aria-label="View" className="flex gap-1 rounded-xl bg-sand-200 p-1">
            {(["list", "map"] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`min-h-11 rounded-lg px-4 text-sm font-bold ${view === v ? "bg-surface text-ink-900 shadow-sm" : "text-ink-800"}`}
              >
                {v === "list" ? "List" : "Map"}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search places"
            aria-label="Search places"
            className="min-h-11 min-w-40 flex-1 rounded-lg border border-sand-200 bg-surface px-3 text-base"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`min-h-11 rounded-full border px-3 text-sm font-bold ${
                filter === f.key ? "border-ember-500 bg-ember-500 text-white" : "border-sand-200 bg-surface text-ink-900"
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="ml-auto text-sm text-muted">
            {total} of {all.length} ticked
          </span>
        </div>
      </div>

      {msg && (
        <p role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink-900 px-4 py-2 text-sm font-bold text-white md:bottom-8">
          {msg}
        </p>
      )}

      {view === "map" ? (
        <PlacesMap items={all.filter((i) => visible(i) && i.lat != null)} ticked={ticked} onToggle={toggle} />
      ) : (
        <>
          {DATA.sections.map((s, n) => {
            const its = all.filter((i) => i.sec === n);
            const shown = its.filter(visible);
            let lastG = "";
            return (
              <details key={n} open className="group rounded-xl border border-sand-200 bg-surface">
                <summary className="flex cursor-pointer list-none items-baseline gap-2 px-4 py-3 text-lg font-extrabold text-ink-900">
                  <span aria-hidden className="text-muted group-open:rotate-90">▸</span>
                  {s.title}
                  <span className="ml-auto text-sm font-normal text-muted">
                    {its.filter((i) => ticked.has(i.id)).length} of {its.length} ticked
                  </span>
                </summary>
                <p className="px-4 pb-2 text-sm text-muted">{s.note}</p>
                {shown.length === 0 && <p className="border-t border-sand-200 px-4 py-3 text-sm text-muted">Nothing matches here.</p>}
                {shown.map((i) => {
                  const head = i.grp && i.grp !== lastG ? i.grp : "";
                  if (i.grp) lastG = i.grp;
                  const t = ticked.has(i.id);
                  return (
                    <div key={i.id}>
                      {head && <p className="px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-muted">{head}</p>}
                      <div className={`flex items-start gap-3 border-t border-sand-200 px-4 py-2.5 ${inPlan(i) ? "bg-ember-500/5" : ""}`}>
                        <input
                          id={`c-${i.id}`}
                          type="checkbox"
                          checked={t}
                          onChange={() => toggle(i.id)}
                          className="mt-1 h-5 w-5 flex-none accent-ember-500"
                        />
                        <label htmlFor={`c-${i.id}`} className="min-w-0 flex-1 cursor-pointer">
                          <span className={`block text-base font-bold ${t ? "text-ember-600" : "text-ink-900"}`}>{i.name}</span>
                          {i.note && <span className="block text-sm text-muted">{i.note}</span>}
                          <Chips i={i} />
                        </label>
                        <div className="flex flex-none flex-col items-end gap-1">
                          {i.q && (
                            <a href={gurl(i.q)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-sm font-bold text-pacific-500 underline underline-offset-2">
                              Google Maps
                            </a>
                          )}
                          {i.custom && (
                            <button type="button" onClick={() => removeCustom(i.id)} className="min-h-11 text-sm text-muted underline" aria-label={`Remove ${i.name}`}>
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="flex flex-wrap gap-2 border-t border-sand-200 px-4 py-3">
                  <button type="button" onClick={() => routeSection(n)} className={btn}>
                    Route ticked places in Google Maps
                  </button>
                  <input
                    value={drafts[n] || ""}
                    onChange={(e) => setDrafts({ ...drafts, [n]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && addCustom(n)}
                    placeholder="Add a place"
                    aria-label={`Add a place to ${s.title}`}
                    className="min-h-11 min-w-40 flex-1 rounded-lg border border-sand-200 px-3 text-base"
                  />
                  <button type="button" onClick={() => addCustom(n)} className={btn}>
                    Add
                  </button>
                </div>
              </details>
            );
          })}
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copy} className={btn}>
          Copy ticked list
        </button>
        <button type="button" onClick={reset} className={btn}>
          Reset ticks
        </button>
      </div>
      {copied && (
        <textarea
          readOnly
          value={copied}
          rows={10}
          className="w-full rounded-lg border border-sand-200 p-3 text-sm"
          onFocus={(e) => e.target.select()}
          aria-label="Ticked list to copy"
        />
      )}
    </div>
  );
}
