// Builds places-checklist.html from checklist-data.mjs and draft-plan.mjs:
//
//   node trip-plan-artifact/build-checklist.mjs
//
// The page is self-contained (no network, works from disk). Ticks are saved in
// the browser's localStorage, so they stay between visits on the same machine.

import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { draft } from "./draft-plan.mjs";
import { borderMiles } from "./border.mjs";
import { SECTIONS, ITEMS } from "./checklist-data.mjs";
import { COORDS, QUERY } from "./checklist-coords.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

// draft stop id -> where it sits in the draft plan
const draftStop = {};
for (const d of draft.days) for (const s of d.stops) {
  draftStop[s.id] = { lat: s.lat, lng: s.lng, place: s.place, city: s.city, day: d.n, date: d.date, weekday: d.weekday.slice(0, 3), time: s.time || "", name: s.name };
}

const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const seen = new Set();
const used = new Set();
const items = ITEMS.map((it) => {
  let id = slug(it.name).slice(0, 60);
  while (seen.has(id)) id += "-2";
  seen.add(id);
  const d = arr(it.d), da = arr(it.da);
  [...d, ...da].forEach((x) => { if (!draftStop[x]) throw new Error(`unknown draft id ${x} in "${it.name}"`); used.add(x); });
  const first = (d.length ? d : da).map((x) => draftStop[x])[0];
  const co = COORDS[it.name];
  let lat = co ? co[0] : it.lat, lng = co ? co[1] : it.lng, approx = !!(co && co[3]);
  const ds = d.length ? draftStop[d[0]] : null;
  if (lat == null && ds) { lat = ds.lat; lng = ds.lng; }
  const hint = ["Tempe, AZ", "California", "San Diego, CA", "California", "Los Angeles, CA", "California", "San Francisco, CA", ""][it.sec];
  const q = QUERY[it.name] || (co && co[2]) || (ds ? `${ds.place}, ${ds.city}` : it.name.replace(/\s*\(.*?\)/g, "") + (hint ? ", " + hint : ""));
  let border = null;
  if (lat != null) { const m = Math.round(borderMiles(lat, lng)); if (m < 70) border = m; }
  return {
    id, sec: it.sec, grp: it.grp || "", name: it.name, note: it.note || "", cur: it.c || "",
    inDraft: d.length > 0, opt: !d.length && da.length > 0,
    draft: first ? `Day ${first.day} · ${first.weekday} ${first.date.slice(5).replace("-", "/")}${first.time ? " · " + first.time : ""}` : "",
    list: !!it.l, food: !!it.food, book: !!it.book, hrs: it.hrs || "", border,
    lat: lat == null ? null : +lat.toFixed(4), lng: lng == null ? null : +lng.toFixed(4), approx, q,
  };
});

// every main draft stop must appear in the checklist
const missing = Object.keys(draftStop).filter((id) => !used.has(id));
if (missing.length) throw new Error("draft stops missing from the checklist: " + missing.join(", "));

const data = JSON.stringify({ sections: SECTIONS, items });
const nDraft = items.filter((i) => i.inDraft).length;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Trip places checklist</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<style>
  :root { --bg:#faf8f4; --ink:#1f2328; --mute:#6a7078; --line:#e2ddd3; --card:#fff; --accent:#0b6e4f; --draft:#e8f4ee; --warn:#b3261e; --amber:#9a6200; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.45 -apple-system, "Segoe UI", Roboto, sans-serif; }
  header { padding:20px 20px 8px; max-width:960px; margin:0 auto; }
  h1 { font-size:22px; margin:0 0 4px; }
  header p { margin:2px 0; color:var(--mute); }
  .bar { position:sticky; top:0; z-index:5; background:var(--bg); border-bottom:1px solid var(--line); padding:10px 20px; }
  .bar-in { max-width:960px; margin:0 auto; display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
  .bar button, .bar select, .bar input { font:inherit; padding:6px 10px; border:1px solid var(--line); border-radius:8px; background:var(--card); color:var(--ink); }
  .bar button { cursor:pointer; }
  .bar button.on { background:var(--accent); color:#fff; border-color:var(--accent); }
  .bar input[type=search] { flex:1; min-width:160px; }
  .count { color:var(--mute); margin-left:auto; }
  main { max-width:960px; margin:0 auto; padding:12px 20px 60px; }
  details.sec { background:var(--card); border:1px solid var(--line); border-radius:12px; margin:14px 0; }
  details.sec > summary { cursor:pointer; padding:12px 14px; font-weight:650; font-size:17px; display:flex; gap:10px; align-items:baseline; list-style:none; }
  details.sec > summary::-webkit-details-marker { display:none; }
  details.sec > summary::before { content:"▸"; color:var(--mute); }
  details.sec[open] > summary::before { content:"▾"; }
  .tally { margin-left:auto; font-size:13px; font-weight:400; color:var(--mute); }
  .secnote { margin:0; padding:0 14px 8px; color:var(--mute); font-size:13.5px; }
  .grp { padding:8px 14px 2px; font-size:12px; font-weight:650; text-transform:uppercase; letter-spacing:.05em; color:var(--mute); }
  .row { display:flex; gap:10px; padding:8px 14px; border-top:1px solid var(--line); align-items:flex-start; }
  .row.ind { background:var(--draft); }
  .row input[type=checkbox] { margin-top:4px; width:18px; height:18px; accent-color:var(--accent); flex:none; }
  .row label { flex:1; cursor:pointer; }
  .nm { font-weight:600; }
  .row.done .nm { color:var(--accent); }
  .nt { color:var(--mute); font-size:13.5px; margin-top:1px; }
  .chips { display:flex; flex-wrap:wrap; gap:5px; margin-top:4px; }
  .chip { font-size:11.5px; padding:1px 7px; border-radius:99px; border:1px solid var(--line); color:var(--mute); background:#fff; white-space:nowrap; }
  .chip.d { background:var(--accent); border-color:var(--accent); color:#fff; }
  .chip.o { border-color:var(--accent); color:var(--accent); }
  .chip.c { border-color:#8a6bbe; color:#6a4a9e; }
  .chip.b { border-color:var(--amber); color:var(--amber); }
  .chip.r { border-color:var(--warn); color:var(--warn); }
  .chip.bd { border-color:#999; }
  .chip.bd.near { border-color:var(--warn); color:var(--warn); font-weight:600; }
  .chip.bd.mid { border-color:var(--amber); color:var(--amber); }
  .del { border:0; background:none; color:var(--mute); cursor:pointer; font-size:16px; }
  .add { display:flex; gap:8px; padding:10px 14px; border-top:1px solid var(--line); }
  .add input { flex:1; font:inherit; padding:6px 10px; border:1px solid var(--line); border-radius:8px; }
  .add button { font:inherit; padding:6px 12px; border:1px solid var(--line); border-radius:8px; background:var(--card); cursor:pointer; }
  .hide { display:none !important; }
  #gparts { max-width:960px; margin:10px auto 0; padding:10px 14px; background:var(--card); border:1px solid var(--line); border-radius:10px; font-size:14px; }
  #gparts a { color:#1a57b3; } #gparts li { margin:3px 0; } #gparts ol { margin:6px 0 0; padding-left:22px; }
  #mapwrap { max-width:960px; margin:0 auto; padding:12px 20px 40px; }
  #map { height:calc(100vh - 190px); min-height:420px; border:1px solid var(--line); border-radius:12px; }
  .mapnote { margin:6px 2px; }
  .pin { position:relative; }
  .pin i { position:absolute; left:-6px; top:-6px; width:12px; height:12px; border-radius:50%; background:#8a9099; border:2px solid #fff; box-shadow:0 0 0 1px rgba(0,0,0,.35); }
  .pin.on i { background:var(--accent); width:16px; height:16px; left:-8px; top:-8px; }
  .pin.dr i { background:#0b6e4f; box-shadow:0 0 0 2px #fff, 0 0 0 3px #0b6e4f; }
  .pin b { position:absolute; left:10px; top:-9px; white-space:nowrap; font:600 12px/1.2 -apple-system, "Segoe UI", sans-serif; color:#1f2328; -webkit-text-stroke:3px #fff; paint-order:stroke fill; display:none; }
  .zmid .pin.on b { display:block; }
  .zhi .pin b { display:block; font-weight:500; }
  .gm { font-size:12.5px; white-space:nowrap; align-self:center; color:#1a57b3; text-decoration:none; padding:2px 8px; border:1px solid var(--line); border-radius:99px; background:#fff; }
  .pop b { font-size:15px; } .pop p { margin:4px 0; color:#555; font-size:13px; } .pop .pa { display:flex; gap:8px; margin-top:6px; flex-wrap:wrap; }
  .pop button, .pop a { font:inherit; font-size:12.5px; padding:3px 9px; border:1px solid #ccc; border-radius:99px; background:#fff; cursor:pointer; text-decoration:none; color:#1a57b3; }
  .key { font-size:13px; color:var(--mute); }
  textarea#out { width:100%; height:240px; margin-top:8px; font:13px/1.4 ui-monospace, monospace; }
  .toast { position:fixed; bottom:18px; left:50%; transform:translateX(-50%); background:#1f2328; color:#fff; padding:8px 14px; border-radius:8px; opacity:0; transition:opacity .2s; pointer-events:none; }
  .toast.on { opacity:1; }
</style>
</head>
<body>
<header>
  <h1>Trip places checklist <a class="gm" href="index.html">Draft route map →</a></h1>
  <p>Dec 26, 2026 – Jan 1, 2027 · Tempe → San Francisco. Every place from the draft plan and your research lists, in travel order. Use List or Map view; every place opens in Google Maps by name.</p>
  <p class="key"><span class="chip d">Draft</span> in the draft plan (ticked to start with) · <span class="chip o">Draft option</span> an "or" in the draft · <span class="chip">Your list</span> from your research · <span class="chip bd">N mi to border</span> shown when under 70 miles (red under 10, amber under 20).</p>
</header>
<div class="bar"><div class="bar-in">
  <button data-v="list" class="on">List</button>
  <button data-v="map">Map</button>
  <button data-f="all" class="on">All</button>
  <button data-f="draft">In draft</button>
  <button data-f="notdraft">Not in draft</button>
  <button data-f="ticked">Ticked</button>
  <button data-f="unticked">Unticked</button>
  <input type="search" id="q" placeholder="Search places">
  <select id="msec" class="hide"></select>
  <button id="conn" class="hide on" title="Draw a line through the ticked places, in list order">Connect ticked ✓</button>
  <button id="gall" title="Google Maps directions through every ticked place, in list order">Route all ticked in Google Maps</button>
  <button id="copy">Copy ticked list</button>
  <button id="reset">Reset to draft</button>
  <span class="count" id="total"></span>
</div></div>
<div id="gparts" class="hide"></div>
<main id="main"></main>
<div id="mapwrap" class="hide"><div id="map"></div><p class="key mapnote" id="rstat"></p><p class="key mapnote">Green = ticked, grey = not ticked; the dashed line joins the ticked places in list order (switch it off with Connect ticked). Zoom in or pick a section above to see names. Click a pin for its details, to tick it, or to open it in Google Maps. Pins marked "~" are only roughly placed; the Google Maps link finds them by name.</p></div>
<main id="outwrap" class="hide"><textarea id="out" readonly></textarea></main>
<div class="toast" id="toast"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script>
const DATA = ${data};
const KEY = "tripChecklist.v1";
const draftIds = new Set(DATA.items.filter(i => i.inDraft).map(i => i.id));
let st = { ticked: null, custom: [] };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
let ticked = new Set(st.ticked || [...draftIds]);
let custom = st.custom || [];
let filter = "all", query = "";
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ticked: [...ticked], custom })); } catch (e) {} };
const esc = (s) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const all = () => [...DATA.items, ...custom.map(c => ({ ...c, custom: true }))];

const gurl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const gdir = (qs) => "https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=" + encodeURIComponent(qs[0]) + "&destination=" + encodeURIComponent(qs[qs.length - 1]) + (qs.length > 2 ? "&waypoints=" + encodeURIComponent(qs.slice(1, -1).join("|")) : "");
function chips(i) {
  const o = [];
  if (i.inDraft) o.push('<span class="chip d">✓ In Draft · ' + esc(i.draft) + '</span>');
  else if (i.opt) o.push('<span class="chip o">Draft option · ' + esc(i.draft) + '</span>');
  if (i.list) o.push('<span class="chip">Your list</span>');
  if (i.custom) o.push('<span class="chip">Added by you</span>');
  if (i.food) o.push('<span class="chip">Food</span>');
  if (i.book) o.push('<span class="chip b">Book ahead</span>');
  if (i.hrs) o.push('<span class="chip r">' + esc(i.hrs) + '</span>');
  if (i.approx) o.push('<span class="chip">pin is approximate</span>');
  if (i.border != null) o.push('<span class="chip bd ' + (i.border < 10 ? "near" : i.border < 20 ? "mid" : "") + '">' + i.border + ' mi to border</span>');
  return o.join("");
}
function row(i) {
  return '<div class="row' + (i.inDraft ? " ind" : "") + (ticked.has(i.id) ? " done" : "") + '" data-id="' + i.id + '">' +
    '<input type="checkbox" id="c-' + i.id + '"' + (ticked.has(i.id) ? " checked" : "") + '>' +
    '<label for="c-' + i.id + '"><div class="nm">' + esc(i.name) + '</div>' +
    (i.note ? '<div class="nt">' + esc(i.note) + '</div>' : "") +
    '<div class="chips">' + chips(i) + '</div></label>' +
    (i.q ? '<a class="gm" target="_blank" rel="noopener" href="' + gurl(i.q) + '">Google Maps</a>' : "") +
    (i.custom ? '<button class="del" title="Remove" data-del="' + i.id + '">×</button>' : "") + '</div>';
}
function render() {
  const open = new Set([...document.querySelectorAll("details.sec[open]")].map(d => d.dataset.s));
  const first = !document.querySelector("details.sec");
  const items = all();
  document.getElementById("main").innerHTML = DATA.sections.map((s, n) => {
    const its = items.filter(i => i.sec === n);
    let lastG = null, body = "";
    for (const i of its) {
      if (i.grp && i.grp !== lastG) body += '<div class="grp" data-g>' + esc(i.grp) + '</div>';
      if (i.grp) lastG = i.grp;
      body += row(i);
    }
    const t = its.filter(i => ticked.has(i.id)).length;
    return '<details class="sec" data-s="' + n + '"' + (first || open.has(String(n)) ? " open" : "") + '><summary>' + esc(s.title) +
      '<span class="tally">' + t + ' of ' + its.length + ' ticked</span></summary><p class="secnote">' + esc(s.note) + '</p>' + body +
      '<div class="add"><button data-route="' + n + '" title="Opens Google Maps directions through the ticked places, in list order (max 10)">Route ticked places in Google Maps</button></div><div class="add"><input type="text" placeholder="Add a place to ' + esc(s.title) + '" data-add="' + n + '"><button data-addbtn="' + n + '">+ Add</button></div></details>';
  }).join("");
  applyFilter();
  const tk = items.filter(i => ticked.has(i.id)).length;
  document.getElementById("total").textContent = tk + " of " + items.length + " ticked";
}
function applyFilter() {
  const items = new Map(all().map(i => [i.id, i]));
  document.querySelectorAll(".row").forEach(r => {
    const i = items.get(r.dataset.id), t = ticked.has(i.id);
    let ok = filter === "all" || (filter === "draft" && i.inDraft) || (filter === "notdraft" && !i.inDraft) || (filter === "ticked" && t) || (filter === "unticked" && !t);
    if (ok && query) ok = (i.name + " " + i.note + " " + i.grp).toLowerCase().includes(query);
    r.classList.toggle("hide", !ok);
  });
  document.querySelectorAll(".grp").forEach(g => {
    let n = g.nextElementSibling, any = false;
    while (n && n.classList.contains("row")) { if (!n.classList.contains("hide")) any = true; n = n.nextElementSibling; }
    g.classList.toggle("hide", !any);
  });
}
function toast(m) { const t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 1800); }

document.getElementById("main").addEventListener("change", e => {
  const r = e.target.closest(".row"); if (!r) return;
  e.target.checked ? ticked.add(r.dataset.id) : ticked.delete(r.dataset.id);
  save();
  r.classList.toggle("done", e.target.checked);
  const sec = r.closest("details"), rows = sec.querySelectorAll(".row");
  sec.querySelector(".tally").textContent = [...rows].filter(x => ticked.has(x.dataset.id)).length + " of " + rows.length + " ticked";
  document.getElementById("total").textContent = all().filter(i => ticked.has(i.id)).length + " of " + all().length + " ticked";
  if (filter === "ticked" || filter === "unticked") applyFilter();
});
document.getElementById("main").addEventListener("click", e => {
  const del = e.target.dataset.del, ab = e.target.dataset.addbtn;
  if (del) { custom = custom.filter(c => c.id !== del); ticked.delete(del); save(); render(); }
  if (ab != null) addCustom(ab);
  if (e.target.dataset.route != null) {
    const n = +e.target.dataset.route, qs = all().filter(i => i.sec === n && ticked.has(i.id) && i.q).map(i => i.q);
    if (qs.length < 2) return toast("Tick at least two places in this section first");
    if (qs.length > 10) toast("Google Maps allows 10 stops: using the first 10 ticked");
    window.open(gdir(qs.slice(0, 10)), "_blank");
  }
});
document.getElementById("main").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset.add != null) addCustom(e.target.dataset.add); });
function addCustom(n) {
  const inp = document.querySelector('[data-add="' + n + '"]'), name = inp.value.trim(); if (!name) return;
  const id = "custom-" + Date.now();
  custom.push({ id, sec: +n, grp: "", name, note: "", inDraft: false, opt: false, draft: "", cur: "", list: false, food: false, book: false, hrs: "", border: null, lat: null, lng: null, approx: false, q: name });
  ticked.add(id); save(); render();
}
document.querySelectorAll(".bar [data-f]").forEach(b => b.addEventListener("click", () => {
  filter = b.dataset.f;
  document.querySelectorAll(".bar [data-f]").forEach(x => x.classList.toggle("on", x === b));
  applyFilter();
}));
document.getElementById("q").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); applyFilter(); });
document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("Reset ticks to the draft plan? Places you added stay on the list.")) return;
  ticked = new Set([...draftIds]); custom.forEach(c => ticked.add(c.id)); save(); render();
});
document.getElementById("copy").addEventListener("click", () => {
  const items = all(); let out = "";
  DATA.sections.forEach((s, n) => {
    const its = items.filter(i => i.sec === n && ticked.has(i.id)); if (!its.length) return;
    out += s.title + "\\n" + its.map(i => "  - " + i.name + (i.draft ? " (" + i.draft + ")" : "")).join("\\n") + "\\n\\n";
  });
  out = out.trim() || "(nothing ticked)";
  const wrap = document.getElementById("outwrap"), ta = document.getElementById("out");
  const fallback = () => { ta.value = out; wrap.classList.remove("hide"); ta.select(); toast("Select and copy the text below"); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out).then(() => toast("Copied"), fallback); else fallback();
});

// ---- Google Maps route through everything ticked ----
document.getElementById("gall").addEventListener("click", () => {
  const box = document.getElementById("gparts");
  const its = all().filter(i => ticked.has(i.id) && i.q && i.hrs !== "Island");
  if (its.length < 2) { box.classList.add("hide"); return toast("Tick at least two places first"); }
  // Google Maps takes at most 10 stops per link (start, 8 in between, end), so long routes are split into parts that join end to start.
  const parts = []; let i0 = 0;
  while (i0 < its.length - 1) { const seg = its.slice(i0, i0 + 10); parts.push(seg); i0 += seg.length - 1; }
  box.innerHTML = "<b>" + its.length + " ticked places in list order. Google Maps allows 10 stops per link, so the route is in " + parts.length + " part" + (parts.length > 1 ? "s; each starts where the last one ended" : "") + ":</b><ol>" +
    parts.map(seg => '<li><a target="_blank" rel="noopener" href="' + gdir(seg.map(x => x.q)) + '">' + esc(seg[0].name) + " → " + esc(seg[seg.length - 1].name) + "</a> (" + seg.length + " stops)</li>").join("") + "</ol>";
  box.classList.remove("hide");
  if (parts.length === 1) window.open(gdir(parts[0].map(x => x.q)), "_blank");
});

// ---- map view ----
let map = null, layer = null, view = "list", connect = true;
const conn = document.getElementById("conn");
conn.addEventListener("click", () => { connect = !connect; conn.classList.toggle("on", connect); conn.textContent = connect ? "Connect ticked ✓" : "Connect ticked"; drawMap(false); });
const msec = document.getElementById("msec");
msec.innerHTML = '<option value="all">All sections</option>' + DATA.sections.map((s, n) => '<option value="' + n + '">' + esc(s.title) + '</option>').join("");
msec.addEventListener("change", () => drawMap(true));
function visible(i) {
  const t = ticked.has(i.id);
  let ok = filter === "all" || (filter === "draft" && i.inDraft) || (filter === "notdraft" && !i.inDraft) || (filter === "ticked" && t) || (filter === "unticked" && !t);
  if (ok && query) ok = (i.name + " " + i.note + " " + i.grp).toLowerCase().includes(query);
  if (ok && msec.value !== "all") ok = i.sec === +msec.value;
  return ok && i.lat != null;
}
function drawMap(fit) {
  if (typeof L === "undefined") { document.getElementById("map").innerHTML = '<p style="padding:20px">The map needs an internet connection to load.</p>'; return; }
  if (!map) {
    map = L.map("map", { zoomSnap: 0.5 });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 18, attribution: "Tiles © Esri" }).addTo(map);
    layer = L.layerGroup().addTo(map);
    map.on("zoomend", zc);
    map.setView([35.5, -118.5], 6);
  }
  layer.clearLayers();
  const pts = [];
  routeTicked();
  for (const i of all().filter(visible)) {
    const on = ticked.has(i.id), nm = i.name.replace(/ ?[(].*?[)]/g, "");
    const icon = L.divIcon({ className: "", html: '<div class="pin' + (on ? " on" : "") + (i.inDraft ? " dr" : "") + '"><i></i><b>' + esc((i.approx ? "~" : "") + nm) + '</b></div>', iconSize: [0, 0] });
    const m = L.marker([i.lat, i.lng], { icon, zIndexOffset: on ? 500 : 0 }).addTo(layer);
    m.bindPopup(() => {
      const d = document.createElement("div"); d.className = "pop";
      d.innerHTML = "<b>" + esc(i.name) + "</b>" + (i.note ? "<p>" + esc(i.note) + "</p>" : "") + '<div class="chips">' + chips(i) + '</div><div class="pa"><button data-t>' + (ticked.has(i.id) ? "Untick" : "Tick (add to trip)") + '</button><a target="_blank" rel="noopener" href="' + gurl(i.q) + '">Open in Google Maps</a></div>';
      d.querySelector("[data-t]").onclick = () => { ticked.has(i.id) ? ticked.delete(i.id) : ticked.add(i.id); save(); render(); drawMap(false); m.closePopup(); };
      return d;
    }, { maxWidth: 320 });
    pts.push([i.lat, i.lng]);
  }
  if (fit && pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 12 });
  zc();
}
let routeLayer = null, routeTok = 0, routeTimer = null;
const rcache = {};
function routeTicked() {
  if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }
  const stat = document.getElementById("rstat"); stat.textContent = "";
  clearTimeout(routeTimer);
  if (!connect) return;
  const its = all().filter(i => visible(i) && ticked.has(i.id) && i.hrs !== "Island");
  const pts = its.map(i => [i.lat, i.lng]);
  if (pts.length < 2) return;
  const tok = ++routeTok;
  routeLayer = L.layerGroup().addTo(map);
  L.polyline(pts, { color: "#0b6e4f", weight: 2, opacity: 0.5, dashArray: "4 6" }).addTo(routeLayer);   // placeholder until the road route arrives
  const use = pts.slice(0, 100), key = use.map(p => p.join(",")).join(";");
  stat.textContent = "Finding the driving route…";
  routeTimer = setTimeout(async () => {
    try {
      let r = rcache[key];
      if (!r) {
        const res = await fetch("https://router.project-osrm.org/route/v1/driving/" + use.map(p => p[1] + "," + p[0]).join(";") + "?overview=full&geometries=geojson");
        const j = await res.json(); if (!j.routes || !j.routes[0]) throw new Error("no route");
        r = rcache[key] = j.routes[0];
      }
      if (tok !== routeTok) return;
      routeLayer.clearLayers();
      L.geoJSON(r.geometry, { style: { color: "#0b6e4f", weight: 4, opacity: 0.85 } }).addTo(routeLayer);
      const mi = Math.round(r.distance / 1609.34), min = Math.round(r.duration / 60);
      stat.textContent = "Driving route through " + use.length + " ticked places in list order: about " + mi + " mi, " + Math.floor(min / 60) + " h " + (min % 60) + " min of driving (no stops).";
    } catch (e) {
      if (tok === routeTok) stat.textContent = "Couldn't load the road route (offline?). Showing straight lines.";
    }
  }, 400);
}
function zc() { const c = document.getElementById("map").classList, z = map.getZoom(); c.toggle("zmid", z >= 7); c.toggle("zhi", z >= 11); }
document.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => {
  view = b.dataset.v;
  document.querySelectorAll("[data-v]").forEach(x => x.classList.toggle("on", x === b));
  document.getElementById("main").classList.toggle("hide", view === "map");
  document.getElementById("mapwrap").classList.toggle("hide", view !== "map");
  msec.classList.toggle("hide", view !== "map");
  conn.classList.toggle("hide", view !== "map");
  if (view === "map") { drawMap(true); setTimeout(() => map && map.invalidateSize(), 50); }
}));
document.querySelectorAll(".bar [data-f]").forEach(b => b.addEventListener("click", () => { if (view === "map") drawMap(true); }));
document.getElementById("q").addEventListener("input", () => { if (view === "map") drawMap(true); });
render();
</script>
</body>
</html>
`;

writeFileSync(join(here, "places-checklist.html"), html);
// The website's Places page (src/app/(app)/places) reads the same list.
mkdirSync(join(here, "..", "src", "data"), { recursive: true });
writeFileSync(join(here, "..", "src", "data", "places-checklist.json"), data);
console.log(`places-checklist.html: ${items.length} places, ${nDraft} in the draft, ${SECTIONS.length} sections`);
const bySec = SECTIONS.map((s, n) => `${s.title}: ${items.filter((i) => i.sec === n).length}`);
console.log(bySec.join("\n"));
