// DRAFT plan v1 — a fresh take on Dec 26 – Jan 1, written by hand (not from the
// repo's seed, which stays untouched). build-data.mjs turns this into draft-data.js.
//
// Ground rules this draft follows:
//  * Stay in the US and as far from the Mexico border as the route allows
//    (the map shows each stop's straight-line distance to the border).
//  * Dunes: Osborne Overlook, ~20 mi north of the border, not the I-8 exit that
//    sits under a mile from it. Route Phoenix -> I-10 -> CA-78, not I-8 (no stop in Blythe).
//  * Few stops per day, with room to linger. Drive times are filled in by the build.
//  * Times are California time (Arizona is 1 hour ahead of California in winter).
//
// Stop fields: id, placeId (same place twice in a row -> use `also`), name, place,
// city, lat, lng, time, kind, cost, verify (true = confirm before you go),
// description, source, alt (an "or" branch).

const stop = (o) => ({ mode: "driving", cost: "", verify: false, source: "", also: [], ...o });

export const draft = {
  title: "Draft plan v1 · desert, coast & hidden gems",
  blurb:
    "Fewer stops, longer stays, and every stop far from the Mexico border. Desert dunes, badlands and a palm oasis on Day 1, then La Jolla, Los Angeles, Big Sur and San Francisco.",
  days: [
    // ---------------------------------------------------------------- Day 1
    {
      n: 1, date: "2026-12-26", weekday: "Saturday",
      title: "Tempe → Osborne Overlook dunes → Borrego badlands & palm oasis → San Diego",
      summary:
        "Straight out on I-10 and CA-78 (not I-8, which hugs the border) on a tank filled the night before: the dunes from Osborne Overlook with a picnic lunch, the badlands from the paved S22 road, then the Borrego Palm Canyon oasis walk in the late afternoon. After dark, over the mountains to San Diego for dinner in Old Town and the night in Point Loma / Old Town, so Day 2 starts at Sunset Cliffs.",
      overnight: "San Diego (Point Loma / Old Town)", lodging: "Point Loma / Old Town", sunset: "16:47",
      planB: {
        title: "Running late, or snow on the mountain road",
        trigger: "Off-road traffic arrives for New Year's from Dec 26, so the CA-78 corridor can be slow. After the oasis walk the drive over the mountains (about 2 hours) is in the dark; check Caltrans QuickMap before you leave Borrego Springs.",
        steps: [
          "Behind schedule: shorten the badlands stop to the paved overlook (no walk) so the oasis walk still starts by 3:00.",
          "Snow or ice on CA-78/CA-79: go Borrego Springs → Ramona → I-15 south instead.",
          "Still too late or tired: sleep in Borrego Springs; Day 2 then starts with the 2-hour drive to San Diego and skips Sunset Cliffs.",
        ],
      },
      stops: [
        stop({
          id: "d1-home", placeId: "home", name: "Leave home (Tempe)", place: "Home · Tempe, AZ", city: "Tempe, AZ",
          lat: 33.4096, lng: -111.9194, time: "7:00am AZ (6:00am CA)", kind: "departure",
          description: "Arizona is one hour ahead of California. Fill the tank the night before: no stop in Blythe, straight on I-10 and CA-78 to Osborne Overlook (about 4 hours). Eat breakfast before leaving and bring snacks and the picnic lunch. Drivers swap at the overlook; use a highway rest area only if someone needs one.",
        }),
        stop({
          id: "d1-osborne", placeId: "osborne", name: "Imperial Sand Dunes from Osborne Overlook", place: "Osborne Overlook", city: "Imperial County, CA",
          lat: 32.9831, lng: -115.1330, time: "~10:30am–12:00pm", kind: "sightseeing", cost: "Free to look; check BLM for any day-use fee", verify: true,
          description:
            "The best place to see the dunes: a raised lookout over a huge sea of sand, with signs and picnic spots. About 20 miles north of the border, unlike the I-8 exit. Stay on the marked paths and walk onto the sand away from the buggy trails. Eat the picnic lunch here; leave by 12:00 to keep the rest of the day (about 1½ hours on to the badlands).",
          source: "https://www.blm.gov/visit/imperial-sand-dunes/rules-and-regulations",
        }),
        stop({
          id: "d1-badlands", placeId: "badlands", name: "Borrego Badlands: paved overlook + a short walk", place: "Thimble Trail trailhead, S22", city: "Borrego Springs, CA",
          lat: 33.3026, lng: -116.1981, time: "~1:30–2:15pm", kind: "sightseeing", cost: "Free", verify: true,
          description:
            "Instead of the 4-mile sandy road to Font's Point, view the badlands from the paved County Road S22 (the Borrego Badlands Overlook is a paved pullout on S22 a few miles east of Borrego Springs; sources disagree on the exact mile marker, so watch for the sign). If time allows, stretch your legs from the small paved parking area at the Thimble Trail trailhead: walk about half a mile to a mile out along the sandy track and back. The first badlands overlook on that trail is about 2 miles out, so this short version only gets you to the edge of the badlands. Don't drive the track in the van.",
        }),
        stop({
          id: "d1-palm", placeId: "palm-canyon", name: "Borrego Palm Canyon oasis walk", place: "Borrego Palm Canyon trailhead", city: "Anza-Borrego Desert State Park, CA",
          lat: 33.2685, lng: -116.4159, time: "~2:45–4:45pm", kind: "sightseeing", cost: "State-park day-use fee (check)", verify: true,
          description:
            "About 3 miles round trip up a boulder-strewn canyon to a real palm oasis, with a trickle of water. Easy walking, and the light is lovely in the late afternoon. Sunset is 4:47: be back at the car by dusk, and carry a phone light in case. Fill water bottles and use the restrooms here; the mountain drive after it has little.",
        }),
        stop({
          id: "d1-oldtown", placeId: "old-town", name: "Dinner in Old Town + night in Point Loma / Old Town", place: "Old Town San Diego State Historic Park", city: "San Diego, CA",
          lat: 32.7543, lng: -117.1976, time: "~7:00pm", kind: "meal",
          description:
            "About a 2-hour drive after dark (CA-78 over the mountains, then down to San Diego; check Caltrans QuickMap before you leave Borrego). Dinner in Old Town: Mexican food in the historic district, a few minutes from the hotel. If the group still has energy, the Gaslamp Quarter is about 10 minutes away. Sleep in Point Loma or Old Town so Day 2 starts at Sunset Cliffs, 5 minutes from the hotel.",
        }),
      ],
    },
    // ---------------------------------------------------------------- Day 2
    {
      n: 2, date: "2026-12-27", weekday: "Sunday",
      title: "La Jolla cove & cave → Torrey Pines → Crystal Cove sunset → Santa Monica",
      summary:
        "A relaxed San Diego morning working north (sea lions at the cove, a hidden sea cave, then the Torrey Pines cliffs), a picnic or Del Mar lunch, then up the coast to Crystal Cove for a late lunch, tide pools and the sunset. Then on to your Santa Monica hotel.",
      overnight: "Santa Monica", lodging: "Santa Monica / Venice (near the pier)", sunset: "16:49",
      planB: {
        title: "Late start or heavy I-5 traffic",
        trigger: "Sunday holiday traffic on I-5 north (and the San Clemente checkpoint) can add an hour. Orange County beaches fill up on holiday weekends.",
        steps: [
          "Drop Sunny Jim Cave and shorten the Torrey Pines walk; leave by 12:45 so you reach Crystal Cove with an hour of light.",
          "If you are very late, skip Crystal Cove and drive straight to Santa Monica for dinner.",
          "If you miss the pier sunset, eat dinner at the pier and see it lit up instead.",
        ],
      },
      stops: [
        stop({
          id: "d2-sunset-cliffs", placeId: "sunset-cliffs", name: "Sunset Cliffs morning walk", place: "Sunset Cliffs Natural Park", city: "San Diego, CA",
          lat: 32.7195, lng: -117.2561, time: "~7:45–8:15am", kind: "sightseeing", cost: "Free",
          description:
            "Five minutes from the Point Loma hotel: sandstone cliffs, arches and surfers, quiet before the crowds. Stay back from the crumbly edges. Then 20 minutes north to La Jolla.",
        }),
        stop({
          id: "d2-cove", placeId: "la-jolla-cove", name: "La Jolla Cove sea lions + coastal walk", place: "La Jolla Cove", city: "La Jolla, CA",
          lat: 32.8505, lng: -117.2730, time: "~8:45–10:00am", kind: "sightseeing", cost: "Free",
          description:
            "Sea lions and seals sit on the rocks, and the coastal path at Ellen Browning Scripps Park next door is a good walk. Coffee and breakfast in the village (Girard Ave and Prospect St have plenty), before the crowds.",
        }),
        stop({
          id: "d2-sunny", placeId: "sunny-jim", name: "Sunny Jim Cave", place: "Sunny Jim Cave", city: "La Jolla, CA",
          lat: 32.8498, lng: -117.2701, time: "~10:15–10:45am", kind: "sightseeing", cost: "Small entry fee", verify: true,
          description:
            "A hand-dug tunnel of about 145 steps down from a gift shop into a sea cave. It's cheap, quick, and most visitors never find it. It is a short walk from the cove. Check the opening hours (it may not open until 10am).",
        }),
        stop({
          id: "d2-torrey", placeId: "torrey-pines", name: "Torrey Pines clifftop walk", place: "Torrey Pines State Natural Reserve", city: "La Jolla, CA",
          lat: 32.9169, lng: -117.2487, time: "~11:00am–1:00pm", kind: "sightseeing", cost: "Parking fee per vehicle (about $25; check)", verify: true,
          description:
            "Walk the Razor Point and Beach Trail loops: the only wild stand of Torrey pines left on the mainland, with sandstone cliffs and tide-pool beach below. Hang gliders launch from the Gliderport just south. Pack a picnic or eat in Del Mar (15 minutes north) before leaving. Heading north next, I-5 passes a permanent Border Patrol checkpoint near San Clemente; it is usually a wave-through, but everyone should carry photo ID (and any immigration papers they hold).",
        }),
        stop({
          id: "d2-crystal", placeId: "crystal-cove", name: "Crystal Cove State Park: beach, tide pools + sunset", place: "Crystal Cove State Park", city: "Newport Coast, CA",
          lat: 33.5745, lng: -117.8420, time: "~2:15–5:00pm", kind: "sightseeing", cost: "Parking fee per vehicle (about $15; check)", verify: true,
          description:
            "About 1½ hours up the coast from Torrey Pines (I-5, then CA-1 through Newport). A rare undeveloped stretch of Orange County coast: wide beach, tide pools at low tide, and the historic 1920s beach cottages. Walk the sand, have a late lunch at the cottages' cafe (check the hours; the Beachcomber is popular and takes reservations) and watch the 4:49 sunset from the beach.",
          also: [{ name: "Laguna Beach (optional)", time: "~5:00pm", description: "Ten minutes south: Main Beach, the Heisler Park clifftop walk and an easy dinner in town, if you would rather arrive in LA later." }],
        }),
      ],
    },
    // ---------------------------------------------------------------- Day 3
    {
      n: 3, date: "2026-12-28", weekday: "Monday",
      title: "Hollywood → Downtown LA → Venice Canals → Santa Monica Pier sunset",
      summary:
        "A slow Los Angeles day, built around what is open on a Monday (the Getty and Griffith are closed): Hollywood Boulevard with a view of the sign, Downtown's food hall, funicular and bookstore, then west across town to the Venice canals and a sunset at the Santa Monica Pier. The hotel is a few minutes from the pier.",
      overnight: "Santa Monica", lodging: "Santa Monica / Venice (near the pier)", sunset: "16:53",
      planB: {
        title: "Rain in LA",
        trigger: "LA rain is rare but possible in late December.",
        steps: [
          "Swap the canals and pier for the Petersen Automotive Museum or LACMA (check Monday hours).",
          "Spend more of the day downtown, indoors: Grand Central Market, the Last Bookstore and the Broad (closed Mondays; check).",
        ],
      },
      stops: [
        stop({
          id: "d3-hollywood", placeId: "hollywood", name: "Hollywood Boulevard + Hollywood Sign view", place: "TCL Chinese Theatre", city: "Hollywood, CA",
          lat: 34.1016, lng: -118.3410, time: "~9:30–11:15am", kind: "sightseeing", cost: "Free to walk",
          description:
            "The Walk of Fame, the TCL Chinese Theatre's handprints and the Dolby Theatre. The Hollywood Sign is visible from the Hollywood & Highland courtyard. Go early, before the crowds; it is touristy, so keep it to an hour or so.",
        }),
        stop({
          id: "d3-downtown", placeId: "grand-central", name: "Grand Central Market, Angels Flight + Last Bookstore", place: "Grand Central Market", city: "Los Angeles, CA",
          lat: 34.0507, lng: -118.2506, time: "~11:45am–2:45pm", kind: "sightseeing", cost: "Food extra (Angels Flight about $1)", verify: true,
          description:
            "A 1917 food hall for lunch, the tiny Angels Flight funicular across the street, then a few blocks to the Last Bookstore (a book tunnel upstairs) and the Bradbury Building lobby. The Walt Disney Concert Hall's free rooftop garden is a short walk.",
        }),
        stop({
          id: "d3-venice", placeId: "venice", name: "Venice Canals", place: "Venice Canals", city: "Venice, Los Angeles, CA",
          lat: 33.9815, lng: -118.4682, time: "~3:30–4:20pm", kind: "sightseeing", cost: "Free",
          description:
            "About 40 minutes west from Downtown. A quiet walk past canal-side houses and footbridges, a few blocks from the boardwalk. It is a world away from the crowds on the beach. The Venice boardwalk and Muscle Beach are a short walk if you have time.",
        }),
        stop({
          id: "d3-pier", placeId: "santa-monica-pier", name: "Santa Monica Pier at sunset", place: "Santa Monica Pier", city: "Santa Monica, CA",
          lat: 34.0089, lng: -118.4974, time: "~4:35–6:30pm", kind: "sightseeing", cost: "Free to walk; rides extra",
          description:
            "The end of Route 66 and a Ferris wheel over the Pacific. Sunset is 4:53: walk the pier first, then watch the light from the sand. Dinner on or near Third Street Promenade, then a short walk to the hotel.",
        }),
      ],
    },
    // ---------------------------------------------------------------- Day 4
    {
      n: 4, date: "2026-12-29", weekday: "Tuesday",
      title: "The Getty → Santa Barbara → Cambria",
      summary:
        "A free hilltop art and garden morning at the Getty, a long lunch in Santa Barbara, then the coast road north to Cambria. This is the main driving day, so there are only two stops.",
      overnight: "Cambria", lodging: "Cambria / San Simeon", sunset: "16:59",
      planB: {
        title: "No Getty reservation",
        trigger: "Free timed tickets can sell out in the holiday week. Book them by Dec 10.",
        steps: [
          "Leave Santa Monica at 9am and spend the extra time in Santa Barbara: Old Mission, Stearns Wharf and State Street.",
          "Arrive in Cambria before dark and walk the Moonstone Beach boardwalk (a short drive from town).",
        ],
      },
      stops: [
        stop({
          id: "d4-getty", placeId: "getty", name: "The Getty Center", place: "The Getty Center", city: "Los Angeles, CA",
          lat: 34.0780, lng: -118.4741, time: "~10:00am–12:30pm", kind: "sightseeing", cost: "Free; parking ~$25 (check)", verify: true,
          description:
            "A hilltop museum campus with the Central Garden, a tram up from the car park, and views over the city to the ocean. Give it 2½ hours and don't try to see everything: pick the garden, one gallery, and the terraces. Needs a timed reservation.",
          source: "https://www.getty.edu/visit/center/",
        }),
        stop({
          id: "d4-sb", placeId: "santa-barbara", name: "Lunch + Stearns Wharf in Santa Barbara", place: "La Super-Rica Taqueria", city: "Santa Barbara, CA",
          lat: 34.4281, lng: -119.6871, time: "~2:15–3:45pm", kind: "meal", cost: "$", verify: true,
          description:
            "A tiny taqueria on Milpas Street with a famously loyal following (Julia Child was a fan). Expect a line. Confirm it's open on a Tuesday; if not, eat on State Street instead. Then a stroll along Stearns Wharf, 5 minutes away.",
          also: [{ name: "Stearns Wharf", time: "~3:00pm", description: "A 1872 wooden pier with sea views. A 20-minute walk to stretch your legs." }],
        }),
        stop({
          id: "d4-cambria", placeId: "cambria", name: "Dinner in Cambria", place: "Linn's Restaurant", city: "Cambria, CA",
          lat: 35.5643, lng: -121.0819, time: "~6:30–8:00pm", kind: "meal", verify: true,
          description:
            "A local institution on Main Street known for its olallieberry pie and hearty plates. You'll arrive after sunset. Check the hours and, if it's full, walk the strip; the village is small.",
        }),
      ],
    },
    // ---------------------------------------------------------------- Day 5
    {
      n: 5, date: "2026-12-30", weekday: "Wednesday",
      title: "Elephant seals → Big Sur → San Francisco",
      summary:
        "Elephant-seal pups at Piedras Blancas, then Highway 1 through Big Sur: McWay Falls, lunch on Nepenthe's terrace, Bixby Bridge. Carmel-by-the-Sea (or Point Lobos, or the Monterey Bay Aquarium) in the afternoon, then about 2½ hours to San Francisco.",
      overnight: "San Francisco", lodging: "San Francisco (Embarcadero / Financial District)", sunset: "17:00",
      planB: {
        title: "Highway 1 closed",
        trigger: "Check Caltrans QuickMap on Dec 29 evening and again at 6:30am. Highway 1 reopened Nov 20 after a storm closure, with one-way traffic control at Fernwood. More rain can close it again.",
        steps: [
          "Take US-101 north through Paso Robles and Salinas to San Francisco (about 4h15, no Big Sur).",
          "Add a stop at Pinnacles or in Monterey if there's time. The elephant seals still work on the way out.",
        ],
      },
      stops: [
        stop({
          id: "d5-seals", placeId: "seals", name: "Elephant seals at Piedras Blancas", place: "Elephant Seal Vista Point", city: "San Simeon, CA",
          lat: 35.6635, lng: -121.2585, time: "~8:30–9:30am", kind: "sightseeing", cost: "Free",
          description:
            "Thousands of seals lie on the beach right below a free boardwalk, and pups are born from mid-December. Go early for the best light and fewer people. Quiet voices; stay behind the rail.",
        }),
        stop({
          id: "d5-mcway", placeId: "mcway", name: "McWay Falls", place: "McWay Falls overlook", city: "Big Sur, CA",
          lat: 36.1578, lng: -121.6724, time: "~10:40–11:20am", kind: "sightseeing", cost: "State-park day-use fee (check)", verify: true,
          description:
            "A waterfall that drops straight onto a turquoise cove, seen from a short level walk above. The trail down to the beach is closed, so this is a 20-minute stop. The photo is the point.",
        }),
        stop({
          id: "d5-nepenthe", placeId: "nepenthe", name: "Lunch at Nepenthe", place: "Nepenthe", city: "Big Sur, CA",
          lat: 36.2218, lng: -121.7597, time: "~11:35am–1:00pm", kind: "meal", cost: "$$$", verify: true,
          description:
            "A cliff-top terrace restaurant open since the 1940s, with a view along the coast. It's pricey and busy, so it's a good place to spend an hour. Share a few plates.",
        }),
        stop({
          id: "d5-bixby", placeId: "bixby", name: "Bixby Bridge", place: "Bixby Creek Bridge", city: "Big Sur, CA",
          lat: 36.3716, lng: -121.9019, time: "~1:25–1:55pm", kind: "sightseeing", cost: "Free",
          description:
            "The most photographed bridge on the coast, a concrete arch above a beach. Use the pullouts on the north side for the classic view, and be careful of traffic on the shoulder.",
        }),
        stop({
          id: "d5-carmel", placeId: "carmel", name: "Carmel-by-the-Sea (skip if you are behind)", place: "Carmel Beach and Ocean Avenue", city: "Carmel-by-the-Sea, CA",
          lat: 36.5552, lng: -121.9233, time: "~2:20–3:45pm", kind: "sightseeing", cost: "Free",
          description:
            "A storybook village with galleries, cottage-style houses and a white-sand beach, only about 5 minutes off the route to San Francisco. It costs the visit time, not extra driving. Skip it if Big Sur ran late; you would reach San Francisco around 6pm instead of 5.",
          also: [
            { name: "Point Lobos (optional)", time: "instead of the town", description: "A state reserve on the Carmel coast with coves, sea otters and cypress trees; parking is limited and it closes around sunset. Allow 1½ hours." },
            { name: "Monterey Bay Aquarium (optional, longer)", time: "replaces Carmel", description: "One of the best aquariums in the US, 20 minutes up the road. Needs 3 hours and advance tickets; you would reach San Francisco after dark." },
          ],
        }),
        stop({
          id: "d5-sf", placeId: "sf-hotel", name: "Arrive in San Francisco", place: "Embarcadero / Financial District", city: "San Francisco, CA",
          lat: 37.7956, lng: -122.3975, time: "~5:00–6:15pm", kind: "hotel", verify: true,
          description:
            "Check in and leave the van in the hotel garage until Jan 1 (check clearance for a 7-seater). Dinner in North Beach or Chinatown, within walking distance. Parking elsewhere costs about $46 per 24 hours.",
        }),
      ],
    },
    // ---------------------------------------------------------------- Day 6
    {
      n: 6, date: "2026-12-31", weekday: "Thursday",
      title: "Golden Gate → Chinatown & North Beach → Wharf → New Year's",
      summary:
        "No driving today. A morning at the Golden Gate Bridge, lunch in Chinatown and coffee in North Beach, Coit Tower's views and the Filbert Steps, a cable car down to the Wharf's old arcade machines and sea lions, then New Year's Eve on the waterfront. It is a full day on foot, so drop Coit Tower if the group is tired.",
      overnight: "San Francisco", lodging: "San Francisco (Embarcadero / Financial District)", sunset: "17:00",
      planB: {
        title: "Fog or rain",
        trigger: "The bridge can vanish in fog, and December is wetter than summer.",
        steps: [
          "Keep Chinatown and North Beach (all indoors or covered) and swap the bridge for the Musée Mécanique and the Cable Car Museum (free).",
          "Alcatraz (alcatrazcitycruises.com only) is a 3-hour half-day if you can get tickets; most days sell out weeks ahead, so treat it as a bonus, not a plan.",
        ],
      },
      stops: [
        stop({
          id: "d6-fortpoint", placeId: "fort-point", name: "Golden Gate Bridge from Fort Point", place: "Fort Point", city: "San Francisco, CA",
          lat: 37.8110, lng: -122.4777, time: "~9:30–11:30am", kind: "sightseeing", mode: "transit", cost: "Free; rideshare there", verify: true,
          description:
            "The brick fort at the foot of the bridge, with the bridge arching right above you. The fort's interior is open Friday to Sunday only, so today you get the outside view and the walk along Marine Drive. Take a rideshare or Muni; leave the van.",
          source: "https://www.nps.gov/fopo/",
        }),
        stop({
          id: "d6-chinatown", placeId: "chinatown", name: "Chinatown: pork buns + fortune cookies", place: "Eastern Bakery", city: "San Francisco, CA",
          lat: 37.7938, lng: -122.4061, time: "~12:30–2:00pm", kind: "meal", mode: "transit", cost: "$", verify: true,
          description:
            "Eastern Bakery is the oldest bakery in Chinatown, known for steamed pork buns and custard tarts. Ross Alley, a block away, has the hand-made fortune cookie factory. Walk up Grant Avenue.",
          also: [
            { name: "Golden Gate Fortune Cookie Factory", time: "~1:15pm", description: "56 Ross Alley. Cookies are folded by hand while you watch. Cash only." },
            { name: "Dim sum alternative", time: "same stop", description: "Hang Ah Tea Room, open since 1920, is another consensus pick if you want a sit-down lunch." },
          ],
        }),
        stop({
          id: "d6-trieste", placeId: "trieste", name: "Coffee at Caffe Trieste", place: "Caffe Trieste", city: "San Francisco, CA",
          lat: 37.7987, lng: -122.4073, time: "~2:15–3:00pm", kind: "meal", mode: "walking", cost: "$", verify: true,
          description:
            "A North Beach espresso café open since the 1950s, a short walk from Chinatown. Sit down, rest your feet, and watch the street.",
        }),
        stop({
          id: "d6-coit", placeId: "coit", name: "Coit Tower + Filbert Street Steps", place: "Coit Tower", city: "San Francisco, CA",
          lat: 37.8024, lng: -122.4058, time: "~3:00–4:15pm", kind: "sightseeing", mode: "walking", cost: "Tower lift about $10; the steps are free", verify: true,
          description:
            "A steep walk up Telegraph Hill to the 1933 tower and its city views (the lift to the top closes by about 5pm; check). Walk down the Filbert Street Steps, a leafy garden stairway where wild parrots live. Steep, so wear good shoes.",
        }),
        stop({
          id: "d6-wharf", placeId: "wharf", name: "Cable car, Musée Mécanique + Pier 39 sea lions", place: "Musée Mécanique", city: "San Francisco, CA",
          lat: 37.8093, lng: -122.4158, time: "~4:30–6:00pm", kind: "sightseeing", mode: "transit", cost: "Free entry; games ~25¢ to a dollar", verify: true,
          description:
            "A free museum of antique arcade machines and mechanical fortune-tellers, most working. Pier 39's sea lions are a short walk away, loud and entertaining. The wharf is crowded; keep it short.",
          also: [{ name: "Cable car (Powell-Hyde line)", time: "~4:15pm", description: "Ride from Powell and Market (or Hyde at Lombard) down to Aquatic Park by the wharf: the line passes the top of Lombard Street. About $8 a ride (check); queues are long at the turnaround, so board a few stops up." }, { name: "Pier 39 sea lions", time: "~5:15pm", description: "A short walk east of the museum. The sea lions pile up on the floating docks beside the pier." }],
        }),
        stop({
          id: "d6-ferry", placeId: "ferry", name: "New Year's Eve on the Embarcadero", place: "Ferry Building", city: "San Francisco, CA",
          lat: 37.7955, lng: -122.3935, time: "evening", kind: "dinner", mode: "walking", verify: true,
          description:
            "Book dinner for 7 before 9pm, by Dec 10–20. The Embarcadero is the traditional place to watch the midnight fireworks; confirm the 2026 show and viewing spots before you go. Eat early and walk, because rideshare surges after midnight.",
        }),
      ],
    },
    // ---------------------------------------------------------------- Day 7
    {
      n: 7, date: "2027-01-01", weekday: "Friday",
      title: "Easy morning → SFO",
      summary: "A slow start, an optional walk at Lands End if your flight is later, and the rental return at SFO.",
      overnight: "Home", lodging: "", sunset: "17:01",
      planB: {
        title: "Early flight",
        trigger: "Be at the SFO Rental Car Center 2½–3 hours before a domestic flight.",
        steps: ["Skip Lands End and go straight to SFO. It's a 22-minute drive in free-flowing traffic; allow double for New Year's morning."],
      },
      stops: [
        stop({
          id: "d7-landsend", placeId: "lands-end", name: "Lands End walk + Sutro Baths (only if your flight is 2pm or later)", place: "Sutro Baths", city: "San Francisco, CA",
          lat: 37.7803, lng: -122.5136, time: "~8:30–10:00am", kind: "sightseeing", cost: "Free", verify: true,
          description:
            "The ruins of a giant Victorian bath house on a rocky headland, with the Golden Gate in the distance. A 1-hour loop on the coastal trail. It's the best-known viewpoint on the west side of the city.",
        }),
        stop({
          id: "d7-sfo", placeId: "sfo", name: "Return the van at SFO", place: "SFO Rental Car Center", city: "San Francisco International Airport, CA",
          lat: 37.6281, lng: -122.4003, time: "by ~10:30am", kind: "departure", verify: true,
          description:
            "780 N McDonnell Rd, then the AirTrain Blue Line to the terminal. Fuel up first (check the return policy). Be there 2½–3 hours before a domestic flight.",
        }),
      ],
    },
  ],
};
