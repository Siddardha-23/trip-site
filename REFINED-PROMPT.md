# Refined prompt — Dec 26 trip replan + site rebuild

Paste everything below the line into Claude Code from the repo root. It replaces
the original one-paragraph request with goals, hard constraints, build loops and
a definition of done.

Source of truth for every fact: `reports/Dec 26 California road trip plan.md`
(researched Dec 5 2026, every price/hour linked). Raw notes:
`research_notes/Dec 26 California road trip plan/`.

---

## Role and outcome

You are rebuilding the trip site for 7 friends (Harshith, Sathwick, Surya,
Harika, Ram Kumar, Madhav, Eswar; drivers: Sathwick, Madhav, Eswar). The outcome
is a site they open on their phones every hour of the trip. It should feel like a
chill trip companion, not a work dashboard: pictures, chips and maps first, and
paragraphs only behind a tap.

## Trip facts (locked unless the user says otherwise)

- **Dates:** leave Phoenix **Sat Dec 26 2026**; fly home from **SFO Fri Jan 1 2027**. That is 6 hotel nights.
- **Backbone (report's recommended plan):** San Diego 1 (Dec 26) · LA 2 (Dec 27–28) · Cambria 1 (Dec 29) · San Francisco 2 (Dec 30–31, NYE).
  - The fallback is Option A from the report: SD 2 / LA 2 / SF 2.
- **Fixed days and closures:**
  - Universal Studios Hollywood is **Mon Dec 28**; Griffith Observatory and the Getty are closed Mondays.
  - Griffith sunset is **Sun Dec 27**.
  - Big Sur is **Wed Dec 30** as a go/no-go day with the US-101 fallback.
  - NYE fireworks are on the Embarcadero, between Mission and Folsom.
- **Vehicle:** one 7–8 seat one-way rental, Phoenix → SFO Rental Car Center.
- **Budget:** modest. Universal is the one splurge; skip Express. Everything else defaults to free or cheap.

## Goals (each one has a check you can run)

| # | Goal | Done when |
|---|------|-----------|
| G1 | **The plan in the site matches the report** | `trip-seed.ts` has 7 days (6 nights + checkout) with the report's dates, weekdays, stops, times, fees and sources. Nothing from the old Dec 27 / 5-night plan remains (grep `2026-12-27` as a start date, "5 nights", "Monterey overnight"). `supabase/seed.sql` and an idempotent live-DB SQL in `.agents/tasks/` mirror it. |
| G2 | **Every place can be navigated to from "my location"** | Every stop and gem has `address`, `lat/lng`, and a `mode` (drive / walk / transit). Its card has a Google Maps button (`/maps/dir/?api=1&destination=…&travelmode=…`, no `origin`). iOS also gets an Apple Maps button. Location sorting asks permission only on tap, with `timeout: 10000`, `maximumAge: 300000` and low accuracy first. |
| G3 | **"Today" view** | From Dec 26 to Jan 1 (America/Los_Angeles), `/` shows the next stop with a leave-by time and a Navigate button, who's driving, minutes to sunset, tonight's hotel, and today's tickets. Before the trip it shows the countdown; after it, the Moments recap. |
| G4 | **No-panic transit** | Step cards (numbered, with fare chips, tap-to-pay or ticket notes, and the exact station) exist for: Muni tap-to-pay, the cable car with a Visitor Passport, NYE free Muni, Metro B Line to Universal, DASH to Griffith, the Golden Gate one-time toll, two Ubers for 7, and the SFO car return with AirTrain. Each card is reachable from the day it applies to. |
| G5 | **Works with no signal** | `app/manifest.ts`, icons and a service worker (read the bundled Next 16 PWA guide first) pre-cache Today, Itinerary, Bookings and Transit. An "Offline · synced HH:MM" chip appears. The site can be installed to the Home Screen on iOS and Android. |
| G6 | **Bookings hub plus a "book by" strip** | Confirmation codes with copy buttons and a QR "show ticket" view. The strip lists the report's dated checklist and disappears item by item as each is marked booked. Private fields never render on the public `/moments`. |
| G7 | **Filmy spots and gems, without overwhelming** | A "Filmy spots" layer shows only entries the report rates verified or likely, labelled by confidence. There are **at most 3 hidden gems per day**, and the gems the report says to drop (e.g. Seward Street Slides, El Matador) are removed. |
| G8 | **Memorable for each person** | Per-person chips (who drives which leg, room split), photo-of-the-day per day, and a post-trip recap built from real data (miles, drive hours, who drove most, settle-up count). No fake stats. |
| G9 | **No AI slop** | Fails the checklist below on zero items. |

## Hard constraints

- **Next.js 16.4 differs from your training data.**
  - Run `npm install` first; node_modules is not installed.
  - Read `node_modules/next/dist/docs/` before writing Next code.
  - `cacheComponents` is on, so do not read cookies, headers or searchParams in statically rendered pages.
- **Facts:** every price, hour or closure keeps its source link. Anything the report marks "verify" or "unverified" shows a small `verify` chip in the UI. Never invent a figure.
- **Secrets:** no secret leaves `.env.local`. Free tiers only: Vercel, Supabase, and Maps with a quota cap.
- **Coverage:** mobile first (390×844) and desktop (1440×900); both must be first-class.
- **Remove the 3D scenes:** delete the WebGL scenes (`src/components/three/*`) from all pages. They cost battery and data and add nothing on the road.
- **Git:** do not commit or push unless asked. Branch first if committing.

## Anti-slop checklist (G9)

- **Visuals.** No:
  - purple or blue gradients, and no blurred glow blobs (remove the ones in the dashboard hero);
  - Inter-only type;
  - a uniform grid of identical cards;
  - the same fade-in on every section;
  - emoji used as icons in headings;
  - stock photos where the group's own or credited real place photos exist.
- **Copy** is facts in the group's voice ("Day 3 · Universal · gates 8:00"), not taglines. Banned words: delve, seamless, elevate, unforgettable journey, embark, curated, "nestled". No rule-of-three filler.
- **Hierarchy.** The next stop is the largest thing on screen, and finished stops collapse to one line.
- **Palette** comes from the route: desert ochre, Pacific blue, SF fog grey, NYE gold. Use one display face for day titles and a body face readable at 16 px in sunlight.
- **Motion.** One signature motion only (the car moving along the route), and it respects `prefers-reduced-motion`.
- **States.** Empty, loading, offline and error states are designed for every list.
- **Accessibility.** Tap targets are ≥ 44 px, text contrast meets WCAG 2.2 AA, a system-following dark theme exists, and light is the default.

## Skills — use in this order

1. `ui-design-craft` + `frontend-design:frontend-design` → set the direction and write `DESIGN.md` (tokens, type, palette, components).
2. `mobile-native` from emilkowalski/skills → while building each phone view (dvh, safe areas, input zoom, sticky hover).
3. `review-animations` → only for the single route animation.
4. `web-design-guidelines` from vercel-labs/agent-skills + `design:accessibility-review` → before calling a loop done.
5. Optional: `npx impeccable detect http://localhost:3000` with `DO_NOT_TRACK=1`, without installing its hooks.

Install steps 2–4 per project into `.claude/skills/`, from a reviewed commit:

```
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code
npx skills add emilkowalski/skills   # keep only mobile-native, review-animations, break-ui
```

Skip ui-ux-pro-max and taste-skill. They duplicate ui-design-craft, ui-ux-pro-max's travel profile pushes glassmorphism, and taste-skill adds hooks and headless Chrome.

## Loops

Run them in order. Each loop ends only when its check passes. Cap each loop at 3 fix iterations; if a check still fails after that, stop and report exactly what fails.

**Loop 0: Setup.** Run `npm install`, then lint, `npm run build` and `npx tsc --noEmit` to get a green baseline. Install the skills. Write `DESIGN.md`.

**Loop 1: Data (G1, G7).** Rewrite the seed from the report.
- Add `address`, `mode` and an optional `placeId` to places, and a `bookings` collection.
- Add `transitGuides` and `filmySpots` to the types.
- Update both SQL files.
- *Check:* build is green, and every day's date and weekday match the calendar. A script lists every place without `address`/`lat`/`lng` (the list must be empty) and every price without a source (must be empty).

**Loop 2: Core features (G2–G6).**
- Build Today, the directions buttons, the location sort, transit cards, the bookings hub and PWA/offline support.
- Fix live location sharing (`RouteMap.tsx`): only `PERMISSION_DENIED` stops sharing, add a timeout, show names on peers, expire stale peers after about 10 minutes, and give the Stop button a visible label.
- *Check:*
  - `npm run dev`, then open `/` with the date mocked to Dec 28 2026 10:00 PT: Universal is the next stop.
  - Mock the date to Dec 20: the countdown shows.
  - Every place card's Google link opens with the correct destination and travel mode.
  - Go offline in DevTools: Today and Itinerary still load.

**Loop 3: Design pass (G8, G9).**
- Apply `DESIGN.md` and remove the 3D scenes.
- Restyle with the skills above.
- Navigation: put a 5-item bottom bar on mobile (Today · Plan · Map · Money · More).
- *Check:*
  - Screenshot every route at 390 px and 1440 px.
  - Run `design:design-critique` and `web-design-guidelines` on them and fix every finding.
  - Walk the anti-slop checklist line by line and record pass/fail.

**Loop 4: Fact check.**
- For every item the report marks "verify" (Universal hours, the SF NYE Muni plan, McWay overlook, Griffith parking rate), re-check the official source.
- Update the seed, or leave the `verify` chip visible.
- *Check:* the list of remaining `verify` items is printed in the final summary.

**Loop 5: Ship.** Lint, build and tsc must be green, and all routes must return 200. List the commits, if asked to commit. Hand back:
- screenshots
- the unchecked booking items
- the remaining `verify` items
- the commands the user must run themselves (Supabase SQL, Vercel deploy)

## Definition of done

G1–G9 checks all pass. Lint, build and tsc are green. Screenshots exist at both sizes. The final message gives the dated "book now" list, the open `verify` items, and anything not finished, plainly, with no hedging.
