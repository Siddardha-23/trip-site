<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Trip plan artifact (`trip-plan-artifact/`)

- The Next.js site is live again (user, Dec 6): plan changes go into the website, keeping its existing features. `trip-plan-artifact/` is the planning workshop that feeds it: `build-data.mjs` also writes `src/data/route-map.json` (the site's Map → Route by day) and `build-checklist.mjs` writes `src/data/places-checklist.json` (the site's /places page). After a seed change: rerun both, then `npm run sync-seed -- --dry-run` and `npm run sync-seed`.
- Merging the draft into the site goes day by day. Day 1 is merged (I-10/CA-78 desert day, no Blythe, no Dateland). Since Dec 12 all hotels are booked (LODGING.md) and the site plan sleeps at them: Miramar (SD), Rosemead (LA), Atascadero, San Bruno (SFO). The draft still uses its own hotel areas. In `checklist-data.mjs`, `c` marks the site plan's day; keep it in step with the seed.
- Publish to Claude artifacts only when the user asks.
- The plan data comes from `src/lib/seed/trip-seed.ts`. After the plan changes, rebuild the map data with `node trip-plan-artifact/build-data.mjs` (it writes `trip-data.js`; road paths come from the public OSRM server and are cached in `route-cache.json`).
- No local servers: the pages must work opened straight from disk (`file://`). Use map tiles that load without a referrer (Esri, not tile.openstreetmap.org).
- `trip-plan-artifact/draft-plan.mjs` is a hand-written draft plan (not from the seed). `build-data.mjs` also writes `draft-data.js` from it; open `index.html?plan=draft` to see it (the page has a Current / Draft switch).
- Border rule (the user's hard requirement): stay inside the US and as far from the Mexico border as the route allows. The page shows every stop's distance to the border; keep new stops well clear, and never route anyone to the border fence or into Mexico. Avoid I-8 east of San Diego and the Grays Well Rd / Old Plank Road dunes access (under a mile from the border); Osborne Overlook is about 20 mi north.
- `trip-plan-artifact/places-checklist.html` is the places checklist (ticks saved in the browser). Edit places in `checklist-data.mjs`, then run `node trip-plan-artifact/build-checklist.mjs`; it fails if a draft stop is missing from the list. After changing `draft-plan.mjs`, rerun it so the "Draft" chips stay current.
- `trip-plan-artifact/index.html` shows the draft only; the checklist tags draft places "In Draft". Google Maps links use place names (not raw coordinates) so pins show real names; add map pins/search text for new checklist places in `checklist-coords.mjs`.
