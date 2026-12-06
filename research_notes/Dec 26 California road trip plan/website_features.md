# Website features and UX for the Dec 26 group road-trip site (7 friends, Phoenix → San Diego → LA → SF, Dec 26 2026 – Jan 1 2027)

Research date: 2026-12-05. Scope: which features and UX patterns the existing Next.js 16 + Supabase + Google Maps trip site should add or change, with evidence, plus implementation notes for location and navigation.

What the repo already has (checked in the code, not on the web):
- Opt-in live location sharing over a Supabase Realtime broadcast channel `trip:live-location` — `src/lib/maps/presence.ts`.
- `RouteMap.tsx` starts `navigator.geolocation.watchPosition(..., { enableHighAccuracy: true, maximumAge: 10_000 })` only when the user taps to start sharing, which is good. However, **any** error callback shows "Location permission denied." and stops sharing, so a TIMEOUT or POSITION_UNAVAILABLE in a dead zone would wrongly end sharing. No `timeout` is set — `src/components/map/RouteMap.tsx` (lines ~287–312).
- There is no `app/manifest.ts`, no service worker and no PWA icons. `public/` holds only the default Next.js SVGs and `src/app/` has no manifest file, so the site cannot yet be installed as a home-screen web app or work offline.
- Routes: `(app)/{itinerary/[day], map, group, money, logistics/rental, gallery}`, plus `moments`. There is no "Today" route.

---

## 1. What do the best group-travel apps do well, what do users complain about, and which features matter before, during and after the trip?

### Takeaway
The products people praise each do one job very well. Wanderlog does a shared itinerary with places on a map and offline access. TripIt puts confirmations in one place and adds "leave now" and check-in reminders. Google Maps lists handle shared places with emoji votes. Splitwise and Tricount turn a pile of expenses into who-pays-whom. Polarsteps makes the trip book afterward. The complaints repeat: clunky UI, paywalls and caps, and making everyone install an app and create an account. A link-based site that needs no install is already ahead on the last point. It should borrow the single-purpose patterns instead of trying to rebuild every app.

### Cited Findings
**Wanderlog**
- Its App Store listing says plans are automatically stored offline, which helps on road trips with poor signal. The listing also offers budget tracking and bill splitting "with a group", with a record of who paid and settle-ups, plus a route optimizer that "automatically rearrange[s]" stops — [Wanderlog App Store](https://apps.apple.com/app/id1476732439)
- With Pro, trips can be exported to Google Maps and a Gmail account can be linked. The developer says core features are free — [Wanderlog App Store (UA listing)](https://apps.apple.com/UA/app/id1476732439)
- Wanderlog claims over 1M users and ratings of 4.9 on the App Store and 4.7 on Google Play (self-reported) — [Wanderlog road trip planner page](https://wanderlog.com/road-trip-planner)
- Trustpilot complaints call it clunky and "not user friendly", say it "could neither suggest nor add en route destinations", and report that it renews without warning — [Trustpilot: wanderlog.com](https://www.trustpilot.com/review/wanderlog.com)
- A third-party NLP aggregate puts its reviews at 57.9% negative and 42.1% positive. This is a rough automated estimate, so weight it low — [JustUseApp Wanderlog reviews](https://justuseapp.com/en/app/1476732439/wanderlog-travel-planner/reviews)

**TripIt**
- Pro flight alerts begin 3 days before departure, and check-in reminders arrive 24 hours before — [TripIt Help: Flight alerts](https://help.tripit.com/en/support/solutions/articles/103000063296-flight-alerts)
- "Go Now" tells you when to leave for the airport from your location, flight status and traffic. It needs location set to "Always Allow" and "Precise Location" — [TripIt Help: Go Now](https://help.tripit.com/en/support/solutions/articles/103000063349-go-now)
- One FlyerTalk complaint is that alerts relied on SMS, which costs money when roaming. The thread is undated and possibly old — [FlyerTalk thread](https://www.flyertalk.com/forum/travel-tools/1145042-my-beef-tripit-3-printerfriendly.html)

**Google Maps lists (shared places)**
- A list can be Private or Shared with a view or edit link, collaborators join via the link, and only the creator controls sharing — [Google Maps Help: Create a list of places](https://support.google.com/maps/answer/7280933?hl=en)
- Group planning lets everyone add places they want to visit and "vote with an emoji, like a heart or a thumbs down". Collaborators can see who added which place and can add notes explaining why — [TechCrunch, Nov 2023](https://techcrunch.com/2023/11/15/google-maps-gets-more-social-feature-help-you-collaborate-with-friends)

**Roadtrippers vs Google Maps**
- An independent review found Google Maps better for real-time routing and Roadtrippers better for discovering stops and building a shared multi-day plan. "Most road trippers end up using both" — [TechRadar on Roadtrippers](https://www.techradar.com/computing/websites-apps/roadtrippers)
- One user quoted in a Wanderlog-authored review called Roadtrippers "nothing more than Google Maps [with] a prettier interface". The source is a competitor, so it is biased — [Wanderlog blog: Roadtrippers review](https://wanderlog.com/blog/?p=672)

**Splitwise / Tricount (expenses)**
- Splitwise's free tier caps new expenses per day, with ads. Money Crashers lists 4 per day, and Trustpilot reviewers report 3 per day since Nov 2023 and say it arrived "with no warning" — [Money Crashers Splitwise review](https://www.moneycrashers.com/splitwise-review/); [Trustpilot: Splitwise](https://au.trustpilot.com/review/splitwise.com)
- Tricount is free with no transaction caps but has no receipt scanning or recurring expenses. The source is a competitor blog — [Finny: Splitwise alternatives 2026](https://getfinny.app/blog/best-splitwise-alternatives-2026)
- With Splitwise's "simplify debts" on, if Anna owes Bob $10 and Bob owes Chris $10, Anna is told to pay Chris directly. Users say the setting is buried and off by default — [Splitwise KB: simplify debts](https://splitwise.uservoice.com/knowledgebase/articles/107220-what-does-the-simplify-debts-setting-do); [Splitwise feedback forum](https://splitwise.uservoice.com/forums/162446-general/suggestions/9376035-make-simplify-debts-more-accessible)

**Polarsteps (memories)**
- It tracks the route automatically on a world map and makes printed Travel Books and "Trip Reels" videos. The listing warns that background location "can decrease battery life" — [Polarsteps App Store](https://apps.apple.com/au/app/polarsteps/id947925763)
- Users praise offline and background tracking. Complaints cover tracking accuracy (for example, a return leg drawn wrong), battery use, and having to regenerate the book after edits — [Polarsteps App Store](https://apps.apple.com/au/app/polarsteps/id947925763); [Trustpilot: Polarsteps](https://ie.trustpilot.com/review/polarsteps.com?page=2)

**Airbnb (arrival information)**
- Airbnb puts "the most critical check-in information for each reservation at the top of your guests' Trips tab 48 hours before check-in". That covers lock codes, directions, parking and Wi-Fi — [Airbnb Newsroom: A new way to check in](https://news.airbnb.com/introducing-a-new-way-to-check-in/)
- The check-in guide was usable "even without Internet access" (2017 launch). Hosts say the guide is now tied to the reservation and harder to find — [Skift 2017](https://skift.com/2017/06/09/airbnb-app-now-provides-hosts-check-in-instructions-for-guests); [Airbnb Community thread](https://community.withairbnb.com/t5/Support-with-your-bookings/Where-s-the-Check-In-Guide-on-the-Updated-Airbnb-App/m-p/2110740)

**Install and account friction**
- An indie developer said the worst part of group planning was "asking everyone else to install another app and create another account just to join the trip" — [Indie Hackers: TabinoTe](https://www.indiehackers.com/product/tabinote)
- One MetaFilter group traveler's solution was a "google doc + a printed-out hard copy and that was fine" — [Ask MetaFilter 2024](https://ask.metafilter.com/378879/Staying-organized-as-a-traveling-group-2024-edition)

### Inferences
- **Before the trip** (now until Dec 26), the features that matter are book-by deadlines, document and ticket collection, packing, budget and who drives. Polls on open decisions also belong here, as in Google Maps lists' emoji votes.
- **During the trip**, the features that matter are a Today view, one-tap navigation, live location, quick expense entry, the place where tonight's lodging check-in details live, and offline access (Airbnb's arrival guide and TripIt's Go Now and reminders).
- **After the trip**, the features that matter are the recap, photos, settle-up and a trip book or reel (Polarsteps).
- The site's biggest built-in edge is that it is a link with no install or account, which is the top complaint about the dedicated apps. Do not add mandatory sign-in for read-only views.
- Borrow Splitwise's "simplify debts" result, a minimal list of transfers, as the default view of the Money page. With 7 people, pairwise balances (up to 21 pairs) overwhelm, and a "Settle up: 4 payments" card is enough.

### Gaps
- No Reddit threads (r/travel, r/roadtrip) were retrieved directly. Search results returned aggregator, vendor or forum content instead, so Reddit sentiment is not cited.
- Apple Journal and Day One were not researched, given the tool-call budget.
- Wanderlog's split between free and Pro features (offline, optimizer, budget) could not be confirmed from an official pricing page.

---

## 2. "Today" mode: what should a during-trip view show?

### Takeaway
The best travel apps change what they show based on time. Airbnb moves check-in information to the top 48 hours before arrival. TripIt pushes a leave-by time based on traffic and a check-in reminder 24 hours ahead. A "Today" screen should show only what matters now: the next stop, when to leave, tonight's bed and check-in, today's tickets, who is driving, the weather and sunset. Everything else stays one tap away.

### Cited Findings
- Airbnb places critical check-in information at the top of the Trips tab 48 hours before check-in — [Airbnb Newsroom](https://news.airbnb.com/introducing-a-new-way-to-check-in/)
- TripIt Go Now combines current location, status and traffic into a "when to leave" alert — [TripIt Help: Go Now](https://help.tripit.com/en/support/solutions/articles/103000063349-go-now)
- TripIt sends check-in reminders 24 hours before departure — [TripIt Help: Flight alerts](https://help.tripit.com/en/support/solutions/articles/103000063296-flight-alerts)
- NN/g: deferring secondary material is "a key guideline for mobile design", and progressive disclosure improves learnability, efficiency and error rate — [NN/g: Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- A designer critique lists "everything visible at once" as an AI-default tell. The fix is to map the user's journey and reveal information at the step where it is needed — [Kosta Canatselis, "Spot the Slop", Jul 23 2026](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c)

### Inferences
- **Proposed Today layout** (mobile, top to bottom):
  - **Hero card:** "Next: Ocean Beach · 18 min · leave by 4:10 pm", with Navigate buttons (see section 3).
  - **Chips row:** today's driver (avatar), the weather icon with high/low, and a sunset countdown ("sunset 4:58 pm, 1 h 12 m").
  - **Today's stops:** a timeline of 3–6 stops with done/next/later states.
  - **Tonight:** a lodging card with address, check-in time, door code behind a "tap to reveal" control, Wi-Fi and parking.
  - **Tickets today:** only the tickets dated today, with the QR or confirmation number big enough to scan.
- **Auto-switching:** the Dashboard should become the Today view from Dec 26 to Jan 1, using America/Los_Angeles time. Before the trip it stays a countdown; after the trip it links to Moments.
- **Leave-by time:** compute it as stop time minus drive time minus a buffer. Drive time can come from a precomputed leg duration already in the itinerary data, so it works offline, with an optional live refresh.
- **Sunset time:** compute on the client from coordinates and date with a small solar-position function (no API needed). It is good for Big Sur and Golden Gate timing, but see Gaps.
- **Push notifications:** skip them for this trip. iOS supports Web Push only for home-screen-installed apps (see section 5), and the setup (VAPID keys, storing subscriptions) is not worth it with 3 weeks left. The group chat already plays that role.

### Gaps
- No primary source was fetched on the accuracy of client-side sunset libraries (such as the SunCalc algorithm). Treat "compute sunset client-side" as an engineering suggestion and spot-check it against NOAA.
- No published usability study of "Today" views in travel apps was found. The evidence is product behaviour (Airbnb, TripIt) plus NN/g's general progressive-disclosure guidance.

---

## 3. Location features: geolocation best practices, distance and nearest sorting, and navigation deep links (Google vs Apple, iOS vs Android), plus live-location sharing

### Takeaway
Ask for location only when someone taps a "Use my location" button, and design for people who say no. Use one-shot `getCurrentPosition` with an explicit `timeout` and a `maximumAge` of a few minutes for "nearest first" sorting. Use `watchPosition` only on the Map's live-share toggle, and always call `clearWatch` when done. For navigation, give every place a primary "Directions" button built on the cross-platform Google Maps URL. It opens the Google Maps app on iOS or Android if installed, otherwise the browser, and starts from the device's location when `origin` is omitted. On iOS, add a secondary Apple Maps button using Apple's unified `maps.apple.com/directions` URL (iOS 18.4+). For live location, use Google Maps' "until you turn this off" sharing as the reliable backbone, and keep the site's own Supabase sharing as a "where's everyone" bonus on the map.

### Cited Findings
**Geolocation API**
- Geolocation "is available only in secure contexts (HTTPS)". Browsers show a permission prompt when `getCurrentPosition()` or `watchPosition()` is called unless permission is already granted or denied, and "the lifetime of a granted permission depends on the user agent". The Permissions API `geolocation` query returns `granted`, `denied` or `prompt` without prompting — [MDN: Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- By default `getCurrentPosition()` "tries to answer as fast as possible with a low accuracy result", and GPS "can take a minute or more to get a fix". `watchPosition()` calls back repeatedly, and its error callback "can be called repeatedly" — [MDN: Using the Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API/Using_the_Geolocation_API)
- `enableHighAccuracy: true` "can result in slower response times or increased power consumption (with a GPS chip on a mobile device for example)", and its default is `false`. `timeout` defaults to `Infinity`, meaning the call "won't return until the position is available". `maximumAge` defaults to `0`, meaning no cached position is reused — [MDN: getCurrentPosition()](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition)
- Lighthouse flags pages that request location on load: "Users are mistrustful of or confused by pages that automatically request their location on page load." Its advice is "Always request geolocation permission after a user action", "Clearly indicate that the action will request geolocation permission", and "Assume users won't give you their locations". It also mentions a `<geolocation>` element as an alternative — [Chrome Lighthouse: geolocation-on-start](https://developer.chrome.com/docs/lighthouse/best-practices/geolocation-on-start)

**Google Maps URLs** (cross-platform, no API key)
- The Directions format is `https://www.google.com/maps/dir/?api=1&destination=...&travelmode=driving|walking|bicycling|two-wheeler|transit`. `origin` "Defaults to most relevant starting location, such as device location, if available". `destination_place_id` requires `destination` — [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)
- With `dir_action=navigate`, navigation starts when the origin is omitted or close to the user; otherwise a route preview is shown. Waypoints are `|`-separated, with "up to three waypoints supported on mobile browsers, and a maximum of nine waypoints supported otherwise". `avoid=ferries,highways,tolls` is also supported — [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)
- Universal behaviour: the URL opens the Google Maps app on Android or iOS if it is installed, otherwise a browser. URLs must be encoded (`%20` or `+`, `|` as `%7C`) and are limited to 2,048 characters — [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)
- Search format: `https://www.google.com/maps/search/?api=1&query=NAME&query_place_id=PLACE_ID`. If both are given, the query is only used when the place ID can't be found — [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)

**Apple Maps URLs**
- "In iOS 18.4 and later, macOS 15.4 and later, and watchOS 11.4 and later," Apple provides unified Maps URLs. The directions format is `https://maps.apple.com/directions?destination=...&mode=driving|walking|transit|cycling`, with optional `source`, repeatable `waypoint`, `avoid=tolls,highways,busy-roads,stairs`, `transit-preferences=bus,subway,commuter,ferry`, and `start=<seconds>` to auto-start navigation. "Leaving off the `source` instructs Maps to display directions … from a person's current location" — [Apple: Adopting unified Maps URLs](https://developer.apple.com/documentation/mapkit/unified-map-urls)
- Place cards use `https://maps.apple.com/place?coordinate=lat,lng&name=...` or `?address=...` or `?place-id=...` — [Apple: Adopting unified Maps URLs](https://developer.apple.com/documentation/mapkit/unified-map-urls)
- In the legacy scheme (`maps.apple.com/?saddr=&daddr=&dirflg=`), only `daddr` is required and a missing `saddr` defaults to the current location — [Apple legacy Map Links reference](https://developer.apple.com/library/prerelease/ios/featuredarticles/iPhoneURLScheme_Reference/MapLinks/MapLinks.html). The `dirflg` codes (d = driving, w = walking, r = transit) come from community guides — [DEV Community](https://dev.to/darrylbayliss/interacting-with-apple-maps-through-url-parameters-1p07). A developer forum thread reports `daddr=lat,long` "no longer working" — [Apple Developer Forums 784030](https://developer.apple.com/forums/thread/784030)
- Apple Maps on the web launched in beta for desktop and iPad only (Safari and Chrome on Mac and iPad, Chrome and Edge on Windows) — [Apple Newsroom, Jul 2024](https://www.apple.com/newsroom/2024/07/apple-maps-on-the-web-launches-in-beta/). It later began working in mobile browsers, including Android, though some testers still got "browser isn't supported" — [Android Central](https://www.androidcentral.com/apps-software/the-apple-maps-web-client-beta-now-runs-on-android-phone-browsers); [Laptop Mag](https://www.laptopmag.com/software/tough-luck-android-users-apple-is-bringing-its-best-app-to-the-web-and-you-cant-have-it)

**Distance and ETA**
- The Routes API `computeRouteMatrix` replaces the legacy Distance Matrix API and is billed per element (origins × destinations). The legacy API allows at most 25 origins or 25 destinations per request — [Routes API: compute route matrix](https://developers.google.com/maps/documentation/routes/compute_route_matrix); [Routes API usage & billing](https://developers.google.com/maps/documentation/routes/usage-and-billing); [Distance Matrix (Legacy) usage](https://developers.google.com/maps/documentation/distancematrix/usage-and-billing)

**Live-location sharing options**
- Google Maps real-time sharing offers a time selector that includes "Until you turn this off". Shared links are capped at up to 24 hours — [Google Maps Help: Share real-time location](https://support.google.com/maps/answer/15437054?hl=en); [Google Maps Help 7326816](https://support.google.com/maps/answer/7326816?hl=en)
- WhatsApp live location offers 15 minutes, 1 hour or 8 hours, with no permanent option. The source is a secondary how-to — [Tom's Guide](https://www.tomsguide.com/how-to/how-to-share-your-live-location-in-whatsapp)

### Inferences (implementation notes)
- **"Use my location" button** (Itinerary day view, Map, Today):
  - On mount, check `navigator.permissions?.query({name:'geolocation'})`. If the state is `granted`, show distances silently. If it is `prompt`, show a pill: "[pin icon] Show distance from me (asks for location)". If it is `denied`, show "Location is off — distances hidden" and keep the list in itinerary order. (Use an SVG pin icon, not an emoji.)
  - On tap, call `getCurrentPosition(ok, err, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 })`. A coarse, 5-minute-old position is plenty for sorting city stops, and it is quick and cheap on battery. Retry with high accuracy only if `coords.accuracy` is above about 1 km.
  - Handle errors by code. A denial (code 1) should stop asking. Unavailable (2) or timeout (3) should say "Can't get a fix (no signal?) — try again" and keep the last known position.
  - Store the last position and its time in `sessionStorage` so other pages don't re-prompt.
- **Distance and sorting:** compute straight-line (haversine) distance on the client to sort "nearest first" and show "2.3 mi". This is free and works offline. Do not call the Routes API for every place. If an ETA is wanted, fetch only the next stop's ETA, or simply let the Directions button show it in Maps.
- **Fix the existing live-share bug:** in `RouteMap.tsx`:
  - Branch on `error.code`. Only `PERMISSION_DENIED` should stop sharing; on code 2 or 3, keep the watch and show "weak signal".
  - Add `timeout: 20000`.
  - Consider `enableHighAccuracy: false` while driving between cities, since freeway-scale accuracy is enough and it saves battery.
  - Show a visible "Sharing · Stop" control.
  - Publish the person's name or avatar, not only a session id.
  - Drop peers older than about 10 minutes, since `presence.ts` already carries `at`.
- **Directions buttons** (per place card): use a primary button plus a small secondary link.
  - **Primary (everyone):** `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name + ', ' + address)}&destination_place_id=${placeId}&travelmode=${mode}`. Omit `origin` so it starts from the device location. Add `&dir_action=navigate` only for driving legs.
  - **Secondary (show only on iOS, or always as "Apple Maps"):** `https://maps.apple.com/directions?destination=${encodeURIComponent(address)}&mode=${mode}` (`mode` = driving|walking|transit). For iPhones older than iOS 18.4, fall back to `https://maps.apple.com/?daddr=${encodeURIComponent(address)}&dirflg=${d|w|r}`. Use an **address string, not raw lat,lng**, because of the reported `daddr` lat/long regression.
  - **Platform choice:** detect iOS with `/iPhone|iPad|iPod/.test(navigator.userAgent)` or iPadOS desktop UA plus `navigator.maxTouchPoints>1`. On Android, show Google only. On iOS, show both and remember the person's last choice in `localStorage` ("Open in: Google · Apple").
  - **Mode per stop:** store a `mode` field on each stop or leg (`driving` for intercity legs and parking lots, `transit` for SF/LA city days, `walking` within neighbourhoods).
  - **Whole day:** for "Open whole day in Google Maps", use waypoints, keeping to 3 or fewer on mobile browsers (9 otherwise) and under 2,048 characters.
  - **Place IDs:** store a Google `place_id` per stop. It makes both the search and directions URLs land on the exact place, for example the correct Universal Studios entrance.
- **Live location recommendation:** before departure, have all 7 people turn on Google Maps location sharing with each other ("Until you turn this off") for the trip. It runs as a native app with background updates. A web page cannot do that reliably once it is backgrounded (see Gaps). WhatsApp's 8-hour cap is fine for a single "find each other at Universal" moment. Keep the site's Supabase live map as an optional extra, not the safety net.

### Gaps
- Whether iOS home-screen web apps re-prompt for location on each launch, or keep the grant, was not confirmed from a primary source. Test on a device.
- The claim that web geolocation stops updating when the browser or PWA is backgrounded or the screen is locked is widely reported but was not verified from a primary source here.
- Browser support for the `<geolocation>` element mentioned by Lighthouse was not checked, and it is likely Chromium-only. Do not depend on it.
- Safari's support for `navigator.permissions.query({name:'geolocation'})` was not verified. Code defensively with `?.` and fall back to showing the button.
- Whether legacy `saddr`/`daddr`/`dirflg` URLs are still officially supported alongside the unified URLs is not stated in Apple's unified-URL doc.
- The Routes API element cap per request differs between language versions of Google's docs (625 or 100 depending on mode). This doesn't matter if the matrix call is skipped.

---

## 4. Offline and poor-signal resilience (Big Sur and desert dead zones): PWA install, service-worker caching, offline maps

### Takeaway
Two layers are needed. **(a)** The site must load the itinerary, lodging, tickets and addresses with no signal: a web app manifest plus a service worker that pre-caches trip pages and data. Install it to the home screen, because iOS 26 opens every Home Screen site as a web app and home-screen apps are exempt from Safari's 7-day storage purge. **(b)** Navigation in dead zones needs downloaded offline maps in Google Maps or Apple Maps. A website cannot provide this. Give each person a 2-minute "before you leave" checklist.

### Cited Findings
**PWA in Next.js**
- Next.js supports `app/manifest.ts` returning `MetadataRoute.Manifest`. To be installable, "you must have: 1. A valid web app manifest … 2. The website served over HTTPS". A custom `beforeinstallprompt` button is "not recommend[ed] … as it is not cross browser and platform (does not work on Safari iOS)". The doc shows an iOS-only "tap Share → Add to Home Screen" hint hidden when `display-mode: standalone` — [Next.js PWA guide (updated 2026-11-23)](https://nextjs.org/docs/app/guides/progressive-web-apps)
- For offline, Next.js offers an experimental `useOffline` hook and config "for connectivity-aware UI and automatic retries of failed navigation and Server Action requests". "For full service-worker-based offline caching, one option is Serwist", with a Turbopack example. It recommends serving `/sw.js` with `Cache-Control: no-cache, no-store, must-revalidate` — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)
- Web Push works on iOS 16.4+ only "for applications installed to the home screen" — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)

**iOS 26 Home Screen web apps**
- "By default, every website added to the Home Screen opens as a web app", and users can switch off "Open as Web App". Manifest icons are used, and a service worker for offline is encouraged — [WebKit: News from WWDC25](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/)
- An Apple Developer Forums thread reports a blank "Add to Home Screen" modal after updating to iOS 26, with no confirmed fix — [Apple Developer Forums 794662](https://developer.apple.com/forums/thread/794662)

**Storage eviction**
- WebKit's 7-day cap deletes script-writable storage (IndexedDB, LocalStorage, Service Worker registrations and more) after 7 days of Safari use without interaction with the site. Home-screen web apps have their own day counter, and WebKit added "an explicit exception for the first-party domain of home screen web applications", keeping their data isolated from Safari — [WebKit: Full Third-Party Cookie Blocking and More](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/). A 2022 WebKit Bugzilla comment notes that the cap on JS-set cookies still applies to home-screen apps — [WebKit Bug 237350](https://bugs.webkit.org/show_bug.cgi?id=237350)

**Offline maps**
- Google Maps offline: driving directions work only "if the entire route is within the offline map". "When you're offline, transit, bicycling, or walking directions are unavailable". There is no traffic or alternate routes. Maps must be updated before they expire and auto-update on Wi-Fi within 15 days of expiry — [Google Maps Help: offline maps](https://support.google.com/maps/answer/6291838?hl=en)
- Apple Maps (iOS 17+) offers offline maps with turn-by-turn directions and ETAs inside the downloaded area. Downloads happen only on Wi-Fi by default (changeable in Offline Maps → Downloads) — [Apple Support 105084](https://support.apple.com/en-us/105084); [MacRumors how-to](https://www.macrumors.com/how-to/download-offline-maps-ios-apple-maps/)

### Inferences (implementation notes)
- **P0 manifest:** add `src/app/manifest.ts` with `name`, `short_name`, `display: 'standalone'`, `start_url: '/'` (the Today view), `theme_color` and `background_color` matching the site palette, and 192/512 PNG icons plus `apple-touch-icon`. Note `public/` currently has none.
- **P0 offline caching** (Serwist with Turbopack, or a hand-written `public/sw.js`):
  - Pre-cache the app shell and the routes `/`, `/itinerary/*`, `/logistics`, `/group` and `/moments`.
  - Use stale-while-revalidate for Supabase GET reads of itinerary, stops, lodging, documents and decisions.
  - Cache photos lazily (cache-first, with a size cap).
  - Do **not** try to cache Google Maps JS tiles, which the Maps terms and API design make impractical (see Gaps).
- **Belt and braces:** also write the itinerary JSON to `localStorage` or IndexedDB on each online load. The Today view can then render from it even if the service worker misses. Show an "Offline · last synced 9:42 am" chip, using `navigator.onLine` or Next's experimental `useOffline`.
- **Expenses offline:** queue expense adds made offline in IndexedDB and sync them when back online. Otherwise someone will lose a gas receipt entry in the desert. (P1, because people can enter it later.)
- **Install hint card** (shown only when not standalone):
  - On iOS: "Share → Add to Home Screen → keep 'Open as Web App' on".
  - On Android Chrome: "⋮ → Add to Home screen / Install app".
  - Keep the iOS 26 blank-modal bug in mind; if it appears, a bookmark still works.
- **"Before you leave" checklist** (in Logistics, P0, one card):
  - Download offline maps in Google Maps or Apple Maps for Phoenix → San Diego (the I-8 desert), the LA basin, and the SF and Big Sur coast (if PCH is used).
  - Turn on Google Maps location sharing with the group.
  - Open the site once on Wi-Fi so it caches.
  - Download any PDF tickets to Files or Wallet.
  - Note that Google offline maps give **driving only**, so for transit in SF or LA, screenshot the plan or use Apple Maps offline.

### Gaps
- Whether Cache Storage (service-worker caches) for home-screen apps is fully covered by WebKit's first-party exemption was not confirmed. Test by installing the site, waiting, and toggling airplane mode.
- The Google Maps Platform terms on caching map tiles offline were not fetched. Treat "don't cache map tiles" as a conservative assumption.
- Serwist's compatibility with Next.js 16.4 / Turbopack was taken from the Next.js doc's link and was not tested. The `useOffline` hook is marked experimental.
- Actual cell dead zones on I-8, I-5 or Big Sur were not researched (other researchers may cover the route).

---

## 5. Public transit guidance UX for SF and LA days

### Takeaway
Transit instructions should be short step cards with icons and chips, not paragraphs. Each card has one line per step (walk, then the line name and colour, then the stop, then the number of stops), a fare chip, and a "How to pay" chip. 2025–26 changed the facts for SF: BART and Muni now accept tap-to-pay with a bank card or phone wallet, and each rider needs their own card or device. That makes "just tap your phone" the instruction, with a caveat about Apple Wallet Express Mode for anyone holding a Clipper card. In LA, Metro Rail requires a TAP fare, which can live in Apple Wallet.

### Cited Findings
**San Francisco (BART, Muni, Clipper)**
- BART became a "Tap and Ride" system on Aug 20, 2025, accepting contactless bank cards and phone wallets. Riders must tap in and out with the same card or device, and each rider needs their own card or device — [BART: Tap and Ride](https://www.bart.gov/tapandride)
- Muni accepts contactless cards and Apple or Google Wallet cards. Tapping a bank card pays the full adult fare, and discounted riders should keep using Clipper — [SFMTA blog: Tap to Pay on Muni](https://www.sfmta.com/blog/tap-pay-ushers-new-era-flexibility-muni); [SF.gov announcement](https://www.sf.gov/news-mayor-lurie-launches-tap-to-pay-across-muni-system-making-it-more-convenient-than-ever-to-use-public-transit)
- iPhone users with a Clipper card in Wallet must turn off Express Transit for Clipper if they want to pay with a bank card instead. Android devices automatically present the Clipper card if one is in Google Wallet — [BART: Tap and Ride](https://www.bart.gov/tapandride)

**Los Angeles (Metro)**
- "To ride Metro Rail, you must pay with a TAP card". TAP can be added in Apple Wallet (Add → Transit Card → TAP). A physical TAP card costs $2 plus fare, there are 2 hours of free transfers, and fare capping applies — [LA Metro: How to Pay](https://metro.net/riding/fares/how-to-pay); [LA Metro: TAP](https://www.metro.net/riding/tap/)
- TAP in Apple Pay supports Express Transit, so you can tap without waking the phone (2020) — [MacRumors 2020](https://www.macrumors.com/2020/09/03/la-metro-tap-card-apple-pay-express-transit/)

**Offline transit directions**
- Google Maps cannot give transit directions offline — [Google Maps Help: offline maps](https://support.google.com/maps/answer/6291838?hl=en)

### Inferences
- **Transit card design** (Itinerary stop or leg of type `transit`). Each step is a row of 40–48 px icon plus short text:
  1. [walk icon] "Walk 4 min to Powell St"
  2. A colour-coded line badge such as "BART · Yellow → SFO" or "Muni F", with "3 stops · 9 min"
  3. "Get off at Embarcadero"

  Below the steps, add three chips: "≈$X each", "Tap phone/card — each person needs their own", and "Tap out too (BART)". Then a primary "Open in Maps (transit)" button using `travelmode=transit` for Google or `mode=transit` for Apple.
- Keep a single "How to pay here" explainer per city, collapsed by default, with Express Mode tips. Do not repeat it on every card.
- Because transit directions don't work offline in Google Maps, the static step cards stored in the site are the offline fallback. Write them in advance for the 3–5 transit hops actually planned.

### Gaps
- No Citymapper or Transit-app design documentation was retrieved, so the step-card pattern above is an inference from common practice, not a cited study.
- San Diego (MTS / PRONTO) payment rules were not researched.
- Whether LA Metro accepts open-loop contactless bank cards on rail as of Dec 2026 is unclear. One search summary mentioned a newer fare system rolling out from Oct 2025 that was not verified. Check metro.net before writing the LA card.
- Exact fares were not collected.

---

## 6. Bookings and tickets hub: confirmations, QR codes, check-in times, "book by when"

### Takeaway
Use a single "Bookings" list grouped by day, where each item is a compact card. It shows a type icon, the name, the date and time, the confirmation number with a copy button, and a "Show ticket" action that opens a full-screen QR or PDF. Items for today float to the top, as Airbnb does with its 48-hour arrival info. A separate "Book by" strip with countdowns covers things that sell out. For this trip that is Alcatraz, which the NPS says sells out a month or more ahead near holidays.

### Cited Findings
- Airbnb surfaces check-in essentials (lock codes, directions, parking, Wi-Fi) at the top of Trips 48 hours before check-in, and its guide historically worked without internet — [Airbnb Newsroom](https://news.airbnb.com/introducing-a-new-way-to-check-in/); [Skift 2017](https://skift.com/2017/06/09/airbnb-app-now-provides-hosts-check-in-instructions-for-guests)
- TripIt uses time-relative reminders, such as check-in reminders 24 hours before — [TripIt Help](https://help.tripit.com/en/support/solutions/articles/103000063296-flight-alerts)
- Alcatraz "frequently sells out in advance, as much as a month or more in summer and near holidays" — [NPS Alcatraz FAQ](https://www.nps.gov/alca/faqs.htm). City Experiences is the official NPS concessioner and says same-day tickets are rarely available — [City Experiences Alcatraz FAQ](https://www.cityexperiences.com/san-francisco/city-cruises/alcatraz/frequently-asked-questions/purchasing-tickets/)
- Third-party guides claim tickets are released 90 days ahead. These are unofficial — [The Better Vacation](https://thebettervacation.com/alcatraz-tickets-last-minute/amp/)

### Inferences
- **Data model:** add a `bookings` table (or extend documents) with:
  - `type` (lodging | ticket | rental | reservation)
  - `title`
  - `starts_at`, `ends_at`, `checkin_at`
  - `address` and `place_id`, so it reuses the Directions buttons
  - `confirmation_code`
  - `qr_image_url` or `pdf_url` (Supabase Storage)
  - `door_code`, hidden behind a tap-to-reveal
  - `holder` (who has the booking in their email)
  - `notes`
  - `book_by` (nullable)
  - `status` (needed | booked)
- **"Show ticket" screen:** open a full-screen white page with a maximum-size QR. Suggest turning screen brightness up, since scanners read better (a common practice, not sourced). Keep it reachable offline through the service-worker cache.
- **"Book by" strip** (Logistics, before the trip): show only `status = needed` items sorted by `book_by`, with a red/amber/green chip ("Alcatraz · sells out — book now"), then hide the strip once everything is booked. This replaces a vague "open decisions" list with dated actions.
- **Privacy:** door codes and confirmation numbers should not appear on the public Moments page. Gate them behind the group's auth, or at least a shared trip PIN.

### Gaps
- Whether Universal Studios Hollywood and Alcatraz City Cruises tickets support Apple Wallet or Google Wallet passes was not verified.
- The exact Alcatraz release window and the Dec 26 – Jan 1 availability were not verified. Researchers covering activities should confirm.
- An unverified single source claimed an Alcatraz closure Oct 26 – Nov 18, 2026. Ignore unless confirmed.

---

## 7. Memory and keepsake features: delightful vs gimmicky

### Takeaway
NN/g distinguishes "surface delight" (isolated playful touches) from "deep delight", which only comes once the product is functional, reliable and usable. It warns that chasing surface delight first wastes effort. For a 7-person, 6-night trip, the keepsakes worth building use data the trip already produces: photos by day, the route actually driven, money spent, and who drove. Shown as an end-of-trip recap, they feel personal. Mechanics that need daily upkeep (passport stamps, daily votes, quote walls) usually die by day 2 unless they take one tap.

### Cited Findings
- NN/g: surface delight is "local and contextual" and comes from "largely isolated interface features". Deep delight requires functionality, reliability, usability and pleasurability first. If teams pursue surface delight first, "we will lose return on investment" — [NN/g: A Theory of User Delight](https://www.nngroup.com/articles/theory-user-delight/)
- Polarsteps turns tracked trips into printed Travel Books and "Trip Reels" videos. Users complain about needing to regenerate the book after edits and about tracking accuracy — [Polarsteps App Store](https://apps.apple.com/au/app/polarsteps/id947925763); [Trustpilot: Polarsteps](https://ie.trustpilot.com/review/polarsteps.com?page=2)
- Google Maps group lists use lightweight emoji voting (heart or thumbs down) on places, a one-tap group decision mechanic — [TechCrunch 2023](https://techcrunch.com/2023/11/15/google-maps-gets-more-social-feature-help-you-collaborate-with-friends)

### Inferences (delightful vs gimmicky for this group)
- **Delightful and cheap (P1, mostly post-trip):**
  - **End-of-trip stats card** with real numbers: miles driven, hours in the car, cities, photos uploaded, the Splitwise-style "settled in N payments", most photographed stop, and who drove most. Meaningful only because they're this group's data, which also avoids the "meaningless stats" slop tell.
  - **Photo of the day:** auto-pick the most-reacted photo per day, or let anyone heart a photo. It becomes the day header in Moments, which already chips day headers.
  - **Route-traced recap map:** the planned route plus the stops actually checked in.
  - **Per-person page:** your photos, your driving legs, your money summary. Cheap if Group, Gallery and Money already key by person.
  - **Shared playlist link:** an embed or link to a collaborative Spotify/Apple Music playlist in the Dashboard. It costs nothing to build. Building a music feature would be gimmicky.
- **Good during the trip, if one-tap:**
  - **Polls for open decisions** ("where to eat tonight"), using emoji reactions per option with no free-text threads.
  - **"Quote of the day" box:** a single optional text field per day, not a social wall.
- **Gimmicky or skip (P2):**
  - **Passport stamps:** geofenced check-ins mean extra location prompts and battery use, and they duplicate the photo log.
  - **Daily highlight voting:** asks 7 tired people to vote every night.
  - **Animated 3D effects beyond the existing car**, achievements or badges, or AI-written daily summaries (an AI-slop risk; see section 9).
  - **Room or seat assignment:** useful as a static table in Logistics, and gimmicky as an interactive feature.

### Gaps
- No primary user research on group-trip keepsakes, such as what friends revisit after a trip, was found.
- No data was found on Spotify collaborative playlist or Jam behaviour, or on "Wrapped"-style recap engagement.
- Apple Journal and Day One trip features were not researched.

---

## 8. Visual-first mobile itinerary design, accessibility (WCAG 2.2 AA), tap targets, dark mode and sunlight

### Takeaway
Use a vertical day timeline of stop cards. Each card has a photo or icon, the name, the time, and distance-from-me plus Directions buttons. Put details (notes, history, transit steps) behind progressive disclosure, and add a small per-day map. Accessibility minimums: WCAG 2.2 AA requires targets of at least 24×24 CSS px or enough spacing, and 44 px is the safer AAA-level size for thumbs on a moving car seat. NN/g's literature review finds light mode reads better for normal-vision users, especially at small sizes. So keep light as the default and offer a dark theme that follows the system for night drives.

### Cited Findings
- WCAG 2.2 SC 2.5.8 Target Size (Minimum), Level AA: targets must be at least 24×24 CSS px, or have spacing so a 24 px circle around each doesn't overlap others. Exceptions include inline links in sentences — [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). The AAA criterion 2.5.5 keeps 44×44 — [Silktide 2.5.8 guide](https://silktide.com/accessibility-guide/the-wcag-standard/2-5/input-modalities/2-5-8-target-size-minimum/)
- NN/g's dark-mode literature review: light mode (positive polarity) gives better legibility and proofreading for normal-vision users, and the advantage grows as font size shrinks. Dark mode can help some users with visual impairments, and users should be able to switch — [NN/g: Dark Mode vs. Light Mode](https://www.nngroup.com/articles/dark-mode/)
- Halation, where light text appears to bleed into a dark background, can cause eye strain in dark mode — [Fast Company](https://www.fastcompany.com/90961802/darkmodevslightmodeuxdebatesettled)
- Progressive disclosure is a key guideline for mobile — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- "Uniform cards" (same padding, radius and height everywhere) are a generated-UI tell. The fix is intentional hierarchy, with the primary element larger and heavier — [Kosta Canatselis 2026](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c)

### Inferences
- **Stop card anatomy:**
  - Left: time ("2:30") over a vertical timeline line.
  - Card: a 64–80 px photo thumbnail or a category icon, the name in bold, and one line with neighbourhood · "2.3 mi from you" · ticket chip if any.
  - Right: a 44×44 Directions button.
  - Tapping the card expands notes and transit steps.
  - The next stop gets a larger card; done stops collapse to one line with a check. This creates the hierarchy the Canatselis critique calls for.
- **Per-day mini map:** a static map image at the top of each day (Google Static Maps or a cached screenshot) with numbered pins. It is lighter than the JS map and can be cached offline.
- **Segmentation:** at most 5 bottom-nav items on mobile: Today · Plan · Map · Money · More, with More holding Group, Gallery, Logistics and Moments. This reduces the current 8 sections to what's used daily.
- **Contrast and sunlight:**
  - Hold AA contrast (4.5:1 body text) everywhere, especially on photo overlays; add a dark scrim behind text on images.
  - Body text at 16 px or larger.
  - Avoid thin weights (≤300) for anything functional, since they wash out in sun. This is common practice; see Gaps.
- **Dark mode:** follow `prefers-color-scheme` and ship a tested dark palette. NN/g supports light as the readable default, and dark is a comfort option at night (NYE in SF, late drives). Avoid pure #FFF on #000 to limit halation.

### Gaps
- No primary study on outdoor or bright-sunlight readability of mobile UIs was retrieved. The NN/g review notes its daytime simulation found no polarity difference, which is not the same as direct sunlight.
- No Airbnb, Hopper or Apple Maps Guides design-system documentation was fetched, so the pattern suggestions are inferences.

---

## 9. What counts as "AI slop" in web design and copy in 2025–2026, and how to avoid it

### Takeaway
The recognised tells:
- **Visual:** a purple or indigo-to-blue gradient on white, Inter or system fonts only, uniform rounded cards with soft shadows, three-column feature grids, identical fade-ins, everything shown at once, and only happy-path states designed.
- **Copy:** generic headlines ("all-in-one", "seamless"), stock vocabulary (delve, tapestry, pivotal, elevate), reflexive rule-of-three lists, and em-dash-for-emphasis tics.

The antidote for a friends' trip site is specificity: real names, real places, real photos, real numbers, in the group's own voice, with colour that means something.

### Cited Findings
- Anthropic (Nov 12, 2025) calls the cause "distributional convergence": "Safe design choices–those that work universally and offend no one–dominate web training data. Without direction, Claude samples from this high-probability center." The defaults it names are Inter, "purple gradients on white backgrounds" and minimal animation. Its guidance is "Pick one distinctive font, use it decisively", "Dominant colors with sharp accents outperform timid, evenly-distributed palettes", one orchestrated page-load reveal rather than scattered micro-interactions, and avoid "Cookie-cutter design that lacks context-specific character" — [Claude blog: Improving frontend design through Skills](https://claude.com/blog/improving-frontend-design-through-skills)
- Kosta Canatselis (Jul 23, 2026) lists these tells:
  - Inter plus a system fallback and nothing else.
  - The purple-to-blue hero gradient ("the safe choice for a SaaS hero").
  - Colour tokens named by appearance (`gradient-start`).
  - Generic headlines ("Scale without limits").
  - Uniform cards, and a left-edge coloured line on panels.
  - Only the happy path designed.
  - "Either nothing moves, or everything fades in with the same timing".
  - Everything visible at once.

  His fixes: "Change the font before you change anything else", "Use colour semantically, not decoratively", "Rewrite every line in a real person's voice", design empty, loading and error states, and use progressive disclosure — [Spot the Slop](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c)
- The purple default is traced to Tailwind UI using indigo as its default accent, which flooded the training data — [DEV: blame Tailwind's indigo-500](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p)
- Others list Inter or system-ui, rounded cards, soft shadows, three-column feature grids and centred heroes as the generic bundle — [Brafton](https://www.brafton.com/blog/graphics/weve-seen-this-website-before-ai-design-and-development/); [Built In: AI design slop](https://builtin.com/articles/ai-design-slop-era)
- Wikipedia's "Signs of AI writing" (WikiProject AI Cleanup advice page) flags AI vocabulary (e.g., delve, intricate, tapestry, pivotal, underscore, landscape, foster, testament), rule-of-three lists that "feign comprehensive analysis", and em dashes used where a comma would do. It stresses these are indicators, not proof — [TechCrunch, Nov 20 2025](https://techcrunch.com/2025/11/20/the-best-guide-to-spotting-ai-writing-comes-from-wikipedia/); [FlowingData](https://flowingdata.com/2025/10/20/signs-of-ai-writing-on-wikipedia/)
- A Trustpilot reviewer dismissed Wanderlog as "an AI created completely nonsense website", which shows users notice and penalise generated-looking content — [Trustpilot: wanderlog.com](https://www.trustpilot.com/review/wanderlog.com)

### Inferences (a slop checklist for this site)
- **Copy:**
  - No taglines ("Your ultimate California adventure awaits").
  - Headings should be facts: "Day 3 · LA · Griffith at sunset".
  - Notes should sound like the group ("park on Vermont, the lot fills by 4").
  - No filler intros on pages.
- **Emoji:** use them at most as functional markers (one per chip type), never stacked in headings ("emoji soup").
- **Stats:** only numbers someone would act on or remember (miles left today, $ owed, minutes to sunset). Drop vanity counters like "8 cities explored!" unless true and meaningful.
- **Colour:** derive the palette from the trip itself (desert ochre, Pacific blue, SF fog grey, NYE gold). Map each colour to a meaning (city or day theme, status), and avoid purple-to-blue gradients.
- **Type:** one characterful display face for day titles and headers, plus a highly legible body face. The body face must stay readable at 16 px in sunlight.
- **Imagery:** use the group's own photos first, then real place photos (the repo already has `PHOTO-CREDITS.md`). Avoid AI-generated illustrations.
- **States:** design empty states ("No photos yet for Day 2 — add the first one"), loading skeletons, and offline and error messages in plain language.
- **Motion:** keep the one signature moment (the animated car on the route) and avoid fade-ins everywhere.

### Gaps
- The Wikipedia page itself was not fetched, so the vocabulary and em-dash points are from secondary summaries (TechCrunch, FlowingData).
- No NN/g or Smashing Magazine article specifically on "AI slop" UI was found within budget. The design-tell evidence is from Anthropic, an independent designer, and dev and agency blogs.

---

## 10. Prioritized feature list (P0 = before Dec 26, P1 = nice to have, P2 = skip)

### Takeaway
With 3 weeks left, P0 is about the trip working in a car with bad signal: a Today view, Directions buttons on every place, a nearest-first "use my location" sort, installable plus offline itinerary and bookings, a bookings hub with tickets and lodging check-in, a "before you leave" checklist (offline maps, Google location sharing), and fixing the live-share error handling. Memory features are P1 and mostly post-trip, so they can ship during or after the trip. Anything needing daily group upkeep is P2.

### Cited Findings
(Priorities are inferences built on the findings cited in sections 1–9. Key anchors:)
- Offline: Google Maps gives no offline transit or walking directions — [Google Maps Help](https://support.google.com/maps/answer/6291838?hl=en). Installability needs a manifest plus HTTPS — [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps). iOS 26 opens Home Screen sites as web apps — [WebKit](https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/)
- Location only on a user action, with a fallback — [Chrome Lighthouse](https://developer.chrome.com/docs/lighthouse/best-practices/geolocation-on-start)
- Directions from current location without an API key — [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started); [Apple unified Maps URLs](https://developer.apple.com/documentation/mapkit/unified-map-urls)
- Time-relative surfacing of check-in info — [Airbnb](https://news.airbnb.com/introducing-a-new-way-to-check-in/); [TripIt](https://help.tripit.com/en/support/solutions/articles/103000063349-go-now)
- Delight only after function — [NN/g](https://www.nngroup.com/articles/theory-user-delight/)

### Inferences — the list

**P0: must ship before Dec 26 (≈ 8 items; the group sees few new screens, mostly better existing ones)**
1. **Today view** (Dashboard auto-switches Dec 26 – Jan 1, PT): next stop with leave-by time and Navigate, driver chip, weather chip, sunset countdown, tonight's lodging card, and today's tickets. *Why:* Airbnb and TripIt both surface what matters now, and NN/g supports progressive disclosure on mobile.
2. **Directions buttons on every place, stop and lodging:** Google Maps URL as primary (no origin, so it starts from the current location, plus `travelmode` per stop), and Apple Maps unified URL as secondary on iOS, with a legacy `daddr` fallback. Store `place_id`, `address` and `mode` per stop.
3. **"Use my location" plus nearest-first sort and distance chips** on the itinerary day, Map and Today. User-initiated only; `getCurrentPosition` with `timeout: 10s`, `maximumAge: 5 min`, low accuracy first; client-side haversine; a graceful "location off" state.
4. **Installable and offline:** `app/manifest.ts` and icons, a service worker (Serwist or hand-written) pre-caching Today, Itinerary, Logistics and Bookings, a localStorage/IndexedDB itinerary snapshot, an "Offline · synced 9:42" chip, and an install hint card for iOS and Android.
5. **Bookings hub:** one list with confirmation codes (copy button), a full-screen QR/PDF "Show ticket" view, check-in times, tap-to-reveal door codes, and a "Book by" strip until everything is booked (Alcatraz first). Keep private fields off public Moments.
6. **"Before you leave" checklist card:**
   - Download offline maps for the desert, LA and SF/Big Sur legs.
   - Turn on Google Maps location sharing with all 7, "until you turn this off".
   - Open the site once on Wi-Fi and add it to the Home Screen.
   - Put transit cards in Wallet (TAP for LA; for SF, tap a phone or bank card, each person their own).
7. **Fix live-share robustness** (`RouteMap.tsx`): only `PERMISSION_DENIED` stops sharing, add a `timeout`, show names or avatars on peer markers, expire stale peers, and add a clear Stop control. Label it a bonus feature, not the safety net.
8. **Money: "Settle up" summary card** with simplified debts (a minimal transfer list), plus quick-add expense in 3 taps (amount, who paid, split all). It needs no daily cap, which avoids the Splitwise free-tier pain.

**P1: nice to have (ship if time allows, or during and after the trip)**
- Transit step cards for the 3–5 planned SF and LA transit hops (icons, line badge, fare chip, "tap your own card/phone" chip), stored statically so they work offline.
- Offline expense queue (IndexedDB, then sync).
- Dark theme via `prefers-color-scheme`, after an AA contrast pass and a 44 px tap-target audit.
- Per-day static mini-map with numbered pins.
- Polls via emoji reactions on "open decisions" options (where to eat, NYE spot).
- Post-trip recap on Moments: real stats (miles, hours driven, driver leaderboard, settled in N payments), photo-of-the-day headers (most-hearted), per-person page, and a shared playlist link.
- Mobile bottom nav reduced to 5 (Today · Plan · Map · Money · More).

**P2: skip for this trip**
- Web Push notifications (iOS needs a home-screen install plus VAPID setup; the group chat already does this).
- Building in-site real-time background tracking or Polarsteps-style auto route recording (battery and accuracy complaints even for native apps; the web can't run in the background).
- Passport stamps and geofenced check-ins, daily highlight voting, achievements or badges, and AI-generated daily summaries.
- Routes API distance matrices for every place (billed per element; haversine plus link-out is enough).
- Trip-book PDF generation (do it after the trip if anyone wants it; Polarsteps users complain about regenerate-to-edit).
- Rebuilding Wanderlog-style planning or route optimization (the route is fixed).

### Gaps
- The priority calls are this researcher's judgment from the cited evidence. The group's actual during-trip habits (who carries iPhone vs Android, data plans, whether anyone already uses Google location sharing) are unknown and should be asked in the group chat.
- The effort for each P0 item was not estimated against the codebase beyond the quick inspection noted at the top.
