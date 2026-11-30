// Seed data for the Arizona -> San Francisco trip.
// SINGLE SOURCE OF TRUTH: transcribed verbatim from _itinerary_extracted.txt.
// Do not invent figures. Mileage, drive-times, costs and warnings are exact.

import type {
  BudgetItem,
  ChecklistItem,
  OpenDecision,
  Person,
  Photo,
  Place,
  RentalAgreement,
  Trip,
  WeatherCard,
} from "@/lib/types";

export const places: Place[] = [
  {
    id: "phoenix",
    name: "Phoenix",
    city: "Phoenix, AZ",
    lat: 33.4484,
    lng: -112.074,
    category: "start",
    description: "Trip start and pickup point. Exact pickup can change mileage slightly.",
  },
  {
    id: "yuma",
    name: "Yuma",
    city: "Yuma, AZ",
    lat: 32.7253,
    lng: -114.6244,
    category: "town",
    description:
      "Historic Colorado River crossing roughly halfway along I-8; a natural lunch and leg-stretch stop with the Territorial Prison above the river.",
  },
  {
    id: "yuma-prison",
    name: "Yuma Territorial Prison State Historic Park",
    city: "Yuma, AZ",
    lat: 32.7295,
    lng: -114.6158,
    category: "sightseeing",
    description:
      "Old Wild-West prison on a bluff over the Colorado River, now an Arizona state historic park.",
  },
  {
    id: "imperial-dunes",
    name: "Imperial Sand Dunes",
    city: "Imperial County, CA",
    lat: 32.9732,
    lng: -115.1731,
    category: "viewpoint",
    description:
      "The largest sand-dune system in California, running along I-8 just inside the state line. Roadside viewing from the pull-offs is free; the off-road fee area needs a BLM permit.",
  },
  {
    id: "tempe",
    name: "Tempe",
    city: "Tempe, AZ",
    lat: null,
    lng: null,
    category: "start",
    description: "Trip start and pickup point. Exact pickup can change mileage slightly.",
  },
  {
    id: "sedona",
    name: "Sedona",
    city: "Sedona, AZ",
    lat: null,
    lng: null,
    category: "sightseeing",
    description: "Red-rock sunrise and a relaxed breakfast stop.",
  },
  {
    id: "oak-creek-vista",
    name: "Oak Creek Vista Overlook",
    city: "Oak Creek Canyon, AZ",
    lat: null,
    lng: null,
    category: "viewpoint",
    description: "Forest Service overlook at the top of the Oak Creek Canyon switchbacks on SR-89A.",
  },
  {
    id: "williams",
    name: "Williams",
    city: "Williams, AZ",
    lat: null,
    lng: null,
    category: "town",
    description: "Historic Route 66 gateway town west of Flagstaff; Day 1 base and Route 66 lunch stop.",
  },
  {
    id: "south-rim",
    name: "Grand Canyon South Rim",
    city: "Grand Canyon, AZ",
    lat: null,
    lng: null,
    category: "national-park",
    description: "Start at Mather Point, then an easy section of the Rim Trail.",
  },
  {
    id: "mather-point",
    name: "Mather Point",
    city: "Grand Canyon, AZ",
    lat: null,
    lng: null,
    category: "viewpoint",
  },
  {
    id: "rim-trail",
    name: "Rim Trail",
    city: "Grand Canyon, AZ",
    lat: null,
    lng: null,
    category: "trail",
  },
  {
    id: "hermit-road",
    name: "Hermit Road",
    city: "Grand Canyon, AZ",
    lat: null,
    lng: null,
    category: "scenic-drive",
    description:
      "Add overlooks if daylight and road conditions allow. Normally open to private vehicles under 22 feet Dec-Feb, weather permitting.",
  },
  {
    id: "san-diego",
    name: "San Diego",
    city: "San Diego, CA",
    lat: null,
    lng: null,
    category: "city",
  },
  {
    id: "balboa-park",
    name: "Balboa Park",
    city: "San Diego, CA",
    lat: null,
    lng: null,
    category: "park",
    description: "Grounds admission free; museums and parking can cost extra.",
  },
  {
    id: "gaslamp-quarter",
    name: "Gaslamp Quarter",
    city: "San Diego, CA",
    lat: null,
    lng: null,
    category: "neighborhood",
    description: "Downtown San Diego's historic nightlife district; the Day 2 evening night out.",
  },
  {
    id: "griffith-observatory",
    name: "Griffith Observatory",
    city: "Los Angeles, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description:
      "Exhibits and the Hollywood Sign view. Building admission free; parking paid, planetarium tickets separate.",
  },
  {
    id: "los-angeles",
    name: "Los Angeles",
    city: "Los Angeles, CA",
    lat: null,
    lng: null,
    category: "city",
  },
  {
    id: "getty-center",
    name: "The Getty Center",
    city: "Los Angeles, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description:
      "Hilltop art museum with gardens and basin-to-ocean views. Admission free; parking paid.",
  },
  {
    id: "santa-monica-pier",
    name: "Santa Monica Pier",
    city: "Santa Monica, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description: "Historic 1909 pier marking the Pacific end of Route 66.",
  },
  {
    id: "venice-beach",
    name: "Venice Beach boardwalk",
    city: "Venice, Los Angeles, CA",
    lat: null,
    lng: null,
    category: "neighborhood",
    description: "The Ocean Front Walk: muscle beach, skate park, murals and vendors.",
  },
  {
    id: "monterey",
    name: "Monterey",
    city: "Monterey, CA",
    lat: 36.6002,
    lng: -121.8947,
    category: "city",
    description: "Central Coast bay city; Day 4 overnight base and the start of the Big Sur drive.",
  },
  {
    id: "cannery-row",
    name: "Cannery Row",
    city: "Monterey, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description: "Historic waterfront street made famous by Steinbeck, near the Monterey Bay Aquarium.",
  },
  {
    id: "carmel",
    name: "Carmel-by-the-Sea",
    city: "Carmel-by-the-Sea, CA",
    lat: null,
    lng: null,
    category: "town",
    description: "Storybook coastal village with a white-sand beach; a Pacific-sunset stop.",
  },
  {
    id: "bixby-bridge",
    name: "Bixby Creek Bridge",
    city: "Big Sur, CA",
    lat: null,
    lng: null,
    category: "viewpoint",
    description: "Iconic arched Big Sur bridge over a coastal canyon on Highway 1.",
  },
  {
    id: "mcway-falls",
    name: "McWay Falls",
    city: "Big Sur, CA",
    lat: null,
    lng: null,
    category: "viewpoint",
    description: "Tidefall onto a hidden cove beach in Julia Pfeiffer Burns State Park, Highway 1.",
  },
  {
    id: "san-francisco",
    name: "San Francisco",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "city",
  },
  {
    id: "golden-gate",
    name: "Golden Gate Bridge",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
  },
  {
    id: "palace-of-fine-arts",
    name: "Palace of Fine Arts",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
  },
  {
    id: "lands-end",
    name: "Lands End & Sutro Baths",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "trail",
    description: "Headland trail through cypress to the ruins of the Sutro Baths.",
  },
  {
    id: "alamo-square",
    name: "Painted Ladies, Alamo Square",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description: "The row of Victorian houses framed by the downtown skyline.",
  },
  {
    id: "twin-peaks",
    name: "Twin Peaks",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "viewpoint",
    description: "The highest easy viewpoint in the city; 360° panorama over the bay.",
  },
  {
    id: "coit-tower",
    name: "Coit Tower",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description: "Telegraph Hill landmark reached by the Filbert Street garden steps.",
  },
  {
    id: "ferry-building",
    name: "Ferry Building",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "sightseeing",
    description: "Ferry Building and Embarcadero.",
  },
  {
    id: "chinatown",
    name: "Chinatown",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "neighborhood",
  },
  {
    id: "north-beach",
    name: "North Beach",
    city: "San Francisco, CA",
    lat: null,
    lng: null,
    category: "neighborhood",
  },
];

export const trip: Trip = {
  id: "az-to-sf-2025",
  title: "Phoenix to San Francisco",
  subtitle: "Dec 27-Jan 1 · 5 nights · 7 friends",
  startDate: "2026-12-27",
  endDate: "2026-12-31", // last hotel night (second SF night / New Year's Eve)
  checkoutDate: "2027-01-01",
  nights: 5,
  travelerCount: 7,
  roomSetup: "2 rooms · 2 queen beds each · split 4 + 3",
  totalIntercityMiles: 1095, // Sum of all intercity legs: 357 + 128 + 335 + 140 + 135 (the extra SF night adds no intercity miles)
  totalDrivingHours: 19, // Sum of per-leg low-bound hours across all days
  pace: "Relaxed first day down I-8 to the coast, then a steady coastal run north with Big Sur driven in daylight",
  bookingStatus: "Nothing booked. This is a planning draft.",
  overnightSummary: "San Diego 1 · Los Angeles 1 · Monterey 1 · San Francisco 2",
  days: [
    {
      id: "day-1",
      dayNumber: 1,
      date: "2026-12-27",
      weekday: "Sunday",
      title: "Desert to the Pacific: Phoenix → Yuma → Imperial Dunes → San Diego",
      overnight: "San Diego",
      summary:
        "Phoenix → Yuma → Imperial Sand Dunes → San Diego via I-8 · About 5.5-6.5 hr · ~357 mi. A relaxed first day: a straight desert run with a Colorado-River lunch stop in Yuma and a dune pull-off, landing on the coast in time for a Gaslamp Quarter night out.",
      legs: [
        {
          id: "leg-1a",
          from: "Phoenix",
          to: "Yuma",
          miles: 185,
          driveTime: "about 2 hr 45 min",
          driveTimeHoursLow: 2.75,
          driveTimeHoursHigh: 3,
          departTime: "9:00am",
          notes:
            "West on I-10 to AZ-85 at Gila Bend, then I-8 to Yuma. Roughly 185 mi and about 2 hr 45 min in normal conditions. A relaxed mid-morning start is fine; this is no longer an early-start day.",
        },
        {
          id: "leg-1b",
          from: "Yuma",
          to: "Imperial Sand Dunes",
          miles: 22,
          driveTime: "about 25-30 min",
          driveTimeHoursLow: 0.5,
          driveTimeHoursHigh: 0.5,
          notes:
            "Continue west on I-8 across the California line to the dunes pull-offs around Gordons Well. A quick roadside photo stop; the off-road fee area is a detour you can skip.",
        },
        {
          id: "leg-1c",
          from: "Imperial Sand Dunes",
          to: "San Diego",
          miles: 150,
          driveTime: "about 2.25-2.75 hr",
          driveTimeHoursLow: 2.25,
          driveTimeHoursHigh: 2.75,
          notes:
            "I-8 climbs out of the Imperial Valley over the mountains and down to San Diego. The In-Ko-Pah / mountain grade is scenic; watch for wind and fog near the summit in winter.",
        },
      ],
      stops: [
        {
          id: "stop-1-phoenix",
          placeId: "phoenix",
          name: "Leave Phoenix",
          kind: "departure",
          time: "9:00am",
          description:
            "Mid-morning start down I-8. Exact pickup point can change the mileage slightly. Fuel before Gila Bend; services thin out across the desert.",
        },
        {
          id: "stop-1-yuma",
          placeId: "yuma",
          name: "Yuma lunch and leg-stretch",
          kind: "meal",
          time: "11:45am-1:15pm",
          description:
            "Reach Yuma around midday for lunch by the Colorado River. If the group wants a stop with substance, the Territorial Prison sits right above the river.",
        },
        {
          id: "stop-1-yuma-prison",
          placeId: "yuma-prison",
          name: "Yuma Territorial Prison (optional)",
          kind: "flex",
          description:
            "An old Wild-West prison on the bluff, now a state historic park. Arizona State Parks day-use fee is about $7 per vehicle (verify before relying on it); winter hours are usually 9:00am-4:30pm daily.",
        },
        {
          id: "stop-1-dunes",
          placeId: "imperial-dunes",
          name: "Imperial Sand Dunes pull-off",
          kind: "sightseeing",
          time: "Afternoon",
          description:
            "Just inside California, I-8 runs along the largest dune field in the state. Pull off at a roadside viewpoint for photos — no permit needed to stop and look; the BLM permit only applies to off-road driving in the fee area.",
        },
        {
          id: "stop-1-san-diego",
          placeId: "san-diego",
          name: "San Diego",
          kind: "checkin",
          time: "Late afternoon / evening",
          description:
            "Check in after the drive over the mountains, then head downtown. If the group has energy, the Gaslamp Quarter is the natural night out; otherwise a short waterfront or Balboa Park walk.",
        },
        {
          id: "stop-1-gaslamp",
          placeId: "gaslamp-quarter",
          name: "Gaslamp Quarter (evening)",
          kind: "activity",
          time: "Evening",
          description:
            "Downtown's walkable, lively heart — Victorian-era blocks of restaurants and bars, a good reward for the first day on the road.",
        },
        {
          id: "stop-1-balboa",
          placeId: "balboa-park",
          name: "Balboa Park (optional)",
          kind: "flex",
          description: "Short walk or the waterfront, not a ticketed attraction.",
        },
      ],
      notes: [
        "Night: San Diego. The first day is an easy ~357-mi run down I-8, so there is no 5:30am start — a mid-morning departure still lands on the coast with the evening free.",
        "Fuel in Phoenix and again in Yuma; the desert stretches between towns are long and services are sparse.",
        "The Imperial Sand Dunes roadside pull-offs are free to stop at. The BLM off-road permit ($55/week off-site, $70 on-site, $185 season as of Oct 2025) is only needed to drive vehicles in the fee area — not for a photo stop.",
        "Winter driving: the I-8 mountain grade west of the Imperial Valley can see wind, fog or rare ice near the summit. Recheck the forecast 24-48 hours before driving.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Sunset_Cliffs_San_Diego_2013.jpg/1280px-Sunset_Cliffs_San_Diego_2013.jpg",
        source:
          "Tuxyso / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Sunset_Cliffs_San_Diego_2013.jpg",
      },
      theme: {
        key: "canyon-to-coast",
        name: "Desert to the Coast",
        mood: "desert tan shifting to Pacific blue",
      },
      experiences: {
        feeling:
          "The trip opens with the wide-open southwestern desert and ends it on the Pacific the same day. No rush, no dawn alarm: let the long straight road and the dunes set a loose, easy tone, and let San Diego's salt air be the reward at the end of it.",
        viewpoints: [
          {
            title: "Imperial Sand Dunes along I-8",
            detail:
              "The largest dune system in California rolls right up to the highway near the state line — 300-foot crests of windblown sand. The roadside pull-offs give you the view without the off-road fee.",
            source: "https://www.blm.gov/visit/imperial-sand-dunes",
          },
          {
            title: "In-Ko-Pah mountain grade",
            detail:
              "West of the Imperial Valley, I-8 climbs through a boulder-strewn mountain pass before dropping toward San Diego — a dramatic change of scenery after hours of flat desert.",
            source: "https://en.wikipedia.org/wiki/Interstate_8",
          },
          {
            title: "Sunset Cliffs Natural Park",
            detail:
              "Dramatic sandstone bluffs over the ocean in Point Loma, timed perfectly for arrival-day sunset. No ticket, no gate, just the horizon.",
            source: "https://www.sandiego.gov/park-and-recreation/parks/regional/shoreline/sunset",
          },
        ],
        hiddenGems: [
          {
            title: "Yuma Territorial Prison",
            detail:
              "A Wild-West prison on a bluff over the Colorado River, now a state historic park with its original strap-iron cells and a dark punishment cell — a genuinely interesting break on an otherwise flat drive.",
            source: "https://azstateparks.com/yuma-territorial",
          },
          {
            title: "Gaslamp Quarter at night",
            detail:
              "Sixteen walkable downtown blocks of restored Victorian buildings, now the city's nightlife core — the easiest place to land for a first evening on the coast.",
            source: "https://en.wikipedia.org/wiki/Gaslamp_Quarter,_San_Diego",
          },
          {
            title: "Old Town San Diego",
            detail:
              "The state historic park preserves California's first European settlement; low-key, walkable, and a genuine sense of the region's layered Mexican and Spanish roots.",
            source: "https://en.wikipedia.org/wiki/Old_Town_San_Diego_State_Historic_Park",
          },
        ],
        foodCulture: [
          {
            title: "A Colorado-River lunch in Yuma",
            detail:
              "Yuma is the midway anchor of the drive and winter lettuce capital of the country; a casual lunch here breaks the desert run roughly in half.",
            source: "https://en.wikipedia.org/wiki/Yuma,_Arizona",
          },
          {
            title: "A real San Diego taco",
            detail:
              "The city's border-shaped food culture lives in its taco shops and Baja-style seafood; a casual taqueria dinner fits the easy arrival mood better than anything formal.",
            source: "https://en.wikipedia.org/wiki/San_Diego",
          },
        ],
      },
    },
    {
      id: "day-3",
      dayNumber: 2,
      date: "2026-12-28",
      weekday: "Monday",
      title: "Early drive to Los Angeles",
      overnight: "Los Angeles",
      summary:
        "Relaxed San Diego morning, then San Diego → Griffith Observatory · About 2.5-4 hr · 128 mi, timed to reach Griffith at dusk.",
      legs: [
        {
          id: "leg-3",
          from: "San Diego",
          to: "Griffith Observatory",
          miles: 128,
          driveTime: "about 2.5-4 hr",
          driveTimeHoursLow: 2.5,
          driveTimeHoursHigh: 4,
          departTime: "Midday",
          notes:
            "128-mile route measured 2 hr 19 min normally and 3 hr 49 min in the high-traffic estimate. Leave around midday so the drive lands at Griffith for golden hour.",
        },
      ],
      stops: [
        {
          id: "stop-3-morning",
          placeId: "san-diego",
          name: "Relaxed San Diego morning",
          kind: "flex",
          time: "Morning",
          description:
            "Keep the morning unhurried — a slow breakfast, the waterfront or Balboa Park — before the short drive north.",
        },
        {
          id: "stop-3-depart",
          placeId: "san-diego",
          name: "Leave San Diego",
          kind: "departure",
          time: "Midday",
          description:
            "The 128-mile route to Griffith Observatory measured 2 hr 19 min normally and 3 hr 49 min in the high-traffic estimate. Time the drive to arrive at dusk.",
        },
        {
          id: "stop-3-griffith",
          placeId: "griffith-observatory",
          name: "Griffith Observatory at dusk",
          kind: "sightseeing",
          time: "Dusk",
          description:
            "See the exhibits and the Hollywood Sign view, then stay for blue hour over the LA basin. Regular Tuesday hours are noon to 10:00pm. Admission to the building is free; the closest parking is paid and planetarium tickets are separate.",
        },
      ],
      notes: [
        "A relaxed San Diego morning, then a drive timed so Griffith Observatory lands at dusk. If Balboa Park is a priority, keep it on the previous afternoon or this morning.",
        "Protect this driving day: avoid adding Route 66 or Joshua Tree detours. Rotate only between listed, rested drivers. If nobody wants a drive this long, this is the first leg to replace with a flight or split with an extra night.",
        "Night: Los Angeles. A Hollywood base fits this stop.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Griffith_Observatory_-_Dusk.jpg/1280px-Griffith_Observatory_-_Dusk.jpg",
        source:
          "Jeremye77 / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Griffith_Observatory_-_Dusk.jpg",
      },
      theme: {
        key: "city-of-angels",
        name: "City of Angels",
        mood: "golden-hour dusk",
      },
      experiences: {
        feeling:
          "LA rewards the group that treats it as a view rather than a checklist. From Griffith, the whole basin spreads out to the ocean at dusk — city lights coming on, the sign on the hill, that specific feeling of having arrived in the myth of the place.",
        viewpoints: [
          {
            title: "Griffith Observatory terraces at dusk",
            detail:
              "Arrive before sunset and stay for blue hour: the free rooftop and lawn give you the Hollywood Sign on one side and the glittering LA basin on the other as the lights come up.",
            source: "https://en.wikipedia.org/wiki/Griffith_Observatory",
          },
          {
            title: "The Getty Center",
            detail:
              "A hilltop art museum above the 405 with gardens, travertine pavilions and a sweeping view across the basin to the ocean. Admission is free; you pay only for parking, and a tram carries you up from the lot.",
            source: "https://en.wikipedia.org/wiki/Getty_Center",
          },
          {
            title: "Griffith Park trails & Mulholland overlook",
            detail:
              "The surrounding park is one of the largest urban wildernesses in North America; a short walk up toward the sign, or a pull-off along Mulholland Drive, trades the parking-lot crowd for quiet ridgeline views over the city and valley.",
            source: "https://en.wikipedia.org/wiki/Mulholland_Drive",
          },
          {
            title: "Santa Monica Pier & the end of Route 66",
            detail:
              "The 1909 pier marks the Pacific end of Route 66 — a fitting coastal bookend to the Williams lunch stop days earlier. Ferris wheel, arcade and ocean, best in late-afternoon light.",
            source: "https://en.wikipedia.org/wiki/Santa_Monica_Pier",
          },
        ],
        hiddenGems: [
          {
            title: "The Last Bookstore, Downtown",
            detail:
              "A cathedral-like independent bookstore in a former bank, with book tunnels and arches upstairs — a quietly magical, un-touristy hour if the morning stop lands downtown.",
            source: "https://en.wikipedia.org/wiki/The_Last_Bookstore",
          },
          {
            title: "Venice Beach boardwalk",
            detail:
              "The Ocean Front Walk just south of Santa Monica is pure LA street theatre — muscle beach, skate park, murals and vendors — a free, lively stroll if the group wants the coast over the hills.",
            source: "https://en.wikipedia.org/wiki/Venice,_Los_Angeles",
          },
          {
            title: "Hollywood Boulevard & the Walk of Fame (optional icon stop)",
            detail:
              "An optional quick tick of the LA myth: the brass stars, the TCL Chinese Theatre forecourt and the Hollywood Sign framed up the hill. Touristy and crowded, so treat it as a photo stop rather than an afternoon.",
            source: "https://en.wikipedia.org/wiki/Hollywood_Walk_of_Fame",
          },
        ],
        foodCulture: [
          {
            title: "Grand Central Market",
            detail:
              "A century-old downtown food hall where the city's immigrant food cultures sit side by side; a single lunch can span Mexican, Thai, and classic deli counters.",
            source: "https://en.wikipedia.org/wiki/Grand_Central_Market",
          },
          {
            title: "Keep valuables out of sight",
            detail:
              "LA is a joy on foot, but it's a big city: lock the car, take nothing visible, and the day stays carefree.",
          },
        ],
      },
    },
    {
      id: "day-4",
      dayNumber: 3,
      date: "2026-12-29",
      weekday: "Tuesday",
      title: "The Pacific Turn: Los Angeles to Monterey & Carmel",
      overnight: "Monterey / Carmel, CA",
      summary:
        "Los Angeles → Monterey / Carmel via US-101 · About 5.5-6 hr · ~335 mi (estimate). Trade the freeway for the Central Coast and a Pacific sunset. Nothing booked — a scenic coastal overnight.",
      legs: [
        {
          id: "leg-4",
          from: "Los Angeles",
          to: "Monterey / Carmel",
          miles: 335,
          driveTime: "about 5.5-6 hr",
          driveTimeHoursLow: 5.5,
          driveTimeHoursHigh: 6,
          departTime: "Morning",
          notes:
            "Estimate, not a transcribed exact figure: US-101 from Los Angeles to the Monterey Peninsula is roughly 330-345 mi and about 5.5-6 hr before stops. Recheck before booking.",
        },
      ],
      stops: [
        {
          id: "stop-4-depart",
          placeId: "los-angeles",
          name: "Leave Los Angeles",
          kind: "departure",
          time: "Morning",
          description:
            "Head up US-101 toward the Central Coast, leaving time for a Pacific sunset in Monterey or Carmel.",
        },
        {
          id: "stop-4-cannery-row",
          placeId: "cannery-row",
          name: "Cannery Row, Monterey",
          kind: "sightseeing",
          time: "Afternoon",
          description:
            "The waterfront street made famous by Steinbeck, now a walkable stretch of the bay with the aquarium nearby.",
        },
        {
          id: "stop-4-carmel",
          placeId: "carmel",
          name: "Carmel-by-the-Sea",
          kind: "sightseeing",
          time: "Late afternoon",
          description:
            "A storybook coastal village of cottages and galleries with a white-sand beach — a gentle place to end the drive.",
        },
        {
          id: "stop-4-sunset",
          placeId: "carmel",
          name: "Pacific sunset",
          kind: "sightseeing",
          time: "Sunset",
          description:
            "Catch sunset over the water from Carmel Beach or the Monterey shoreline before dinner.",
        },
      ],
      notes: [
        "Night: Monterey / Carmel. A scenic coastal overnight — nothing booked.",
        "The LA → Monterey distance and drive-time are an estimate (US-101 ~330-345 mi, ~5.5-6 hr), not a transcribed exact figure. Recheck before booking.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Cannery_Row%2C_Monterey%2C_California.jpg/1280px-Cannery_Row%2C_Monterey%2C_California.jpg",
        source:
          "Lance Vanlewen / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Cannery_Row,_Monterey,_California.jpg",
      },
      theme: {
        key: "pacific-turn",
        name: "The Pacific Turn",
        mood: "coastal fog / teal",
      },
      experiences: {
        feeling:
          "This is where the trip leaves the freeway behind and turns to the sea. Cannery Row, a storybook village, and a Pacific sunset — a slower, salt-air evening that sets up the Big Sur drive to come.",
        viewpoints: [
          {
            title: "Cannery Row waterfront, Monterey",
            detail:
              "The old sardine-cannery street along the bay, immortalized by Steinbeck, now a strollable waterfront with the Monterey Bay Aquarium at its end.",
            source: "https://en.wikipedia.org/wiki/Cannery_Row",
          },
          {
            title: "Carmel Beach at sunset",
            detail:
              "A crescent of white sand below the village of Carmel-by-the-Sea, facing straight west — one of the better free sunset perches on the coast.",
            source: "https://en.wikipedia.org/wiki/Carmel-by-the-Sea,_California",
          },
        ],
        hiddenGems: [
          {
            title: "Carmel-by-the-Sea village",
            detail:
              "A one-square-mile town of fairytale cottages, hidden courtyards and galleries, with no street addresses — made for an unhurried evening wander.",
            source: "https://en.wikipedia.org/wiki/Carmel-by-the-Sea,_California",
          },
          {
            title: "Monterey State Historic Park",
            detail:
              "Adobe buildings from California's Spanish and Mexican eras, walkable in the old town — a quiet counterpoint to the bustle of Cannery Row.",
            source: "https://en.wikipedia.org/wiki/Monterey,_California",
          },
        ],
        foodCulture: [
          {
            title: "Monterey Bay seafood",
            detail:
              "The bay's fishing heritage still shows up on the plate — clam chowder and fresh catch along Cannery Row and Fisherman's Wharf make an easy coastal dinner.",
            source: "https://en.wikipedia.org/wiki/Monterey,_California",
          },
        ],
      },
    },
    {
      id: "day-5",
      dayNumber: 4,
      date: "2026-12-30",
      weekday: "Wednesday",
      title: "Big Sur to the City: Monterey → Highway 1 → San Francisco",
      overnight: "San Francisco, CA",
      summary:
        "Monterey → Big Sur / Highway 1 (driven in full daylight) → San Francisco by evening. Arrive for the first of two SF nights and take a gentle first look at the city.",
      legs: [
        {
          id: "leg-5",
          from: "Monterey",
          to: "San Francisco (via Big Sur / Hwy 1)",
          miles: 140,
          driveTime: "a slow full-daylight day, several hours with stops",
          driveTimeHoursLow: 4.5,
          driveTimeHoursHigh: 6,
          departTime: "Early morning",
          notes:
            "Estimate, not a transcribed exact figure: the Monterey → Big Sur → San Francisco coastal routing is only about 140 mi but is a slow, winding full-day drive with many stops. Drive Big Sur in full daylight. Highway 1 is prone to seasonal and storm closures — check Caltrans/NPS status before relying on the coast route, and have the US-101 inland alternative ready.",
        },
      ],
      stops: [
        {
          id: "stop-5-depart",
          placeId: "monterey",
          name: "Leave Monterey early",
          kind: "departure",
          time: "Early morning",
          description:
            "Start early to drive Big Sur in full daylight and still reach San Francisco by evening.",
        },
        {
          id: "stop-5-bixby",
          placeId: "bixby-bridge",
          name: "Bixby Creek Bridge",
          kind: "sightseeing",
          time: "Morning",
          description:
            "The iconic arched span over a coastal canyon — the signature Big Sur photo stop.",
        },
        {
          id: "stop-5-mcway",
          placeId: "mcway-falls",
          name: "McWay Falls",
          kind: "sightseeing",
          time: "Midday",
          description:
            "An 80-foot waterfall dropping onto a cove beach in Julia Pfeiffer Burns State Park, viewed from a short overlook trail.",
        },
        {
          id: "stop-5-overlooks",
          name: "Big Sur coastal overlooks",
          kind: "flex",
          time: "Afternoon",
          description:
            "Pull off at the cliff-edge turnouts along Highway 1 as time and daylight allow.",
        },
        {
          id: "stop-5-arrive-sf",
          placeId: "san-francisco",
          name: "Arrive in San Francisco",
          kind: "checkin",
          time: "Evening",
          description:
            "Reach the city by evening and check in for the first of two SF nights. If this is a one-way rental, returning it here can avoid city parking; rental terms and drop fees are not priced yet.",
        },
        {
          id: "stop-5-first-look",
          placeId: "ferry-building",
          name: "A gentle first look at the city",
          kind: "flex",
          time: "Evening",
          description:
            "After a full day on the coast, keep the first evening easy: a stroll along the Ferry Building and Embarcadero, or the Golden Gate at dusk if there is still light. The full San Francisco day comes tomorrow.",
        },
      ],
      notes: [
        "Night: San Francisco (first of two SF nights). Tomorrow is a full settled SF day and New Year's Eve before the January 1 checkout.",
        "Drive Big Sur / Highway 1 in full daylight. The coast road is prone to seasonal and storm-related closures — check Caltrans and NPS status before relying on it, and keep the US-101 inland route as a backup.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach%2C_March_2018.jpg/1280px-Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach%2C_March_2018.jpg",
        source:
          "Frank Schulenburg / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach,_March_2018.jpg",
      },
      theme: {
        key: "big-sur-to-city",
        name: "Big Sur to the City",
        mood: "cliff greens into a Pacific-blue arrival",
      },
      experiences: {
        feeling:
          "The coast road, driven slowly in daylight, is the quiet heart of the trip: Bixby Bridge, McWay Falls, and turnout after turnout of open Pacific. By evening the cliffs give way to the city — a soft landing before tomorrow's full San Francisco day. Let this one breathe; you have earned a slow arrival.",
        viewpoints: [
          {
            title: "Bixby Creek Bridge, Big Sur",
            detail:
              "One of the most photographed bridges on the California coast, its concrete arch spanning a deep canyon with the Pacific beyond — the classic Big Sur morning stop.",
            source: "https://en.wikipedia.org/wiki/Bixby_Creek_Bridge",
          },
          {
            title: "McWay Falls, Julia Pfeiffer Burns State Park",
            detail:
              "A tidefall that drops straight onto a hidden cove beach; a short, level overlook trail delivers one of the coast's most unreal views.",
            source: "https://en.wikipedia.org/wiki/McWay_Falls",
          },
          {
            title: "Big Sur coastal turnouts",
            detail:
              "Between the headline stops, Highway 1 is lined with cliff-edge pull-offs over the open Pacific. Stop often while there is daylight — the drive itself is the attraction.",
            source: "https://en.wikipedia.org/wiki/Big_Sur",
          },
          {
            title: "Ferry Building & Embarcadero at dusk",
            detail:
              "A gentle first taste of the city on arrival: the lit clock tower and the bay-front promenade, an easy evening walk after a long day on the road.",
            source: "https://en.wikipedia.org/wiki/San_Francisco_Ferry_Building",
          },
        ],
        hiddenGems: [
          {
            title: "Point Lobos State Natural Reserve",
            detail:
              "Just south of Carmel at the start of the drive, a reserve of coves, cypress and sea otters — an easy early leg-stretch before the cliffs begin.",
            source: "https://en.wikipedia.org/wiki/Point_Lobos",
          },
          {
            title: "Pfeiffer Beach, Big Sur",
            detail:
              "Down a narrow, easy-to-miss side road, a beach with purple-tinged sand and a sea-arch the sun shines through late in the day — worth the detour if time allows.",
            source: "https://en.wikipedia.org/wiki/Pfeiffer_Beach",
          },
        ],
        foodCulture: [
          {
            title: "A Big Sur roadhouse lunch",
            detail:
              "The handful of lodges and cafes along Highway 1 are the only food for miles — plan a midday stop rather than assuming a town is around the next bend.",
            source: "https://en.wikipedia.org/wiki/Big_Sur",
          },
          {
            title: "An easy first SF dinner",
            detail:
              "Keep the arrival evening low-key: something near the hotel or along the Embarcadero. Save the big neighborhood meal for the full city day tomorrow.",
          },
        ],
      },
    },
    {
      id: "day-sf-full",
      dayNumber: 5,
      date: "2026-12-31",
      weekday: "Thursday",
      title: "San Francisco & Midnight: a full city day, then New Year's Eve",
      overnight: "San Francisco, CA",
      summary:
        "A full settled day across San Francisco — Golden Gate viewpoints, the Presidio and Lands End, the Palace of Fine Arts, Alamo Square, the hilltop overlooks and historic neighborhoods — then New Year's Eve in the city. The trip's finale. Second SF night.",
      legs: [],
      stops: [
        {
          id: "stop-sf-golden-gate",
          placeId: "golden-gate",
          name: "Golden Gate Bridge viewpoints",
          kind: "sightseeing",
          time: "Morning",
          description:
            "Start at the bridge: Battery Spencer on the Marin side for the classic head-on view, or Marshall's Beach below the Presidio bluffs. Fog permitting, this is the signature San Francisco photo.",
        },
        {
          id: "stop-sf-presidio-lands-end",
          placeId: "lands-end",
          name: "The Presidio & Lands End Trail",
          kind: "activity",
          time: "Late morning",
          description:
            "Walk the Lands End Trail along the headland to the ruins of the Sutro Baths, with cypress, ocean and the bridge behind you — one of the city's best free coastal walks.",
        },
        {
          id: "stop-sf-palace",
          placeId: "palace-of-fine-arts",
          name: "Palace of Fine Arts",
          kind: "sightseeing",
          time: "Midday",
          description:
            "The lone surviving structure of the 1915 world's fair: a Roman-style rotunda and colonnade around a swan lagoon, free to wander.",
        },
        {
          id: "stop-sf-alamo-square",
          placeId: "alamo-square",
          name: "Painted Ladies, Alamo Square",
          kind: "sightseeing",
          time: "Afternoon",
          description:
            "The row of Victorian houses with the downtown skyline behind them — the postcard view, from the park lawn.",
        },
        {
          id: "stop-sf-twin-peaks",
          placeId: "twin-peaks",
          name: "Twin Peaks overlook",
          kind: "sightseeing",
          time: "Late afternoon",
          description:
            "Drive or climb to the highest easy viewpoint in the city for a 360° panorama of the grid, the bay and both bridges — best as the light turns gold.",
        },
        {
          id: "stop-sf-coit-chinatown",
          placeId: "coit-tower",
          name: "Coit Tower, Chinatown & North Beach",
          kind: "activity",
          time: "Evening",
          description:
            "Telegraph Hill and Coit Tower, then down into Chinatown — the oldest in North America — and the Italian cafes of North Beach for dinner.",
        },
        {
          id: "stop-sf-nye",
          name: "New Year's Eve in the city",
          kind: "flex",
          time: "Night",
          description:
            "Ring in 2027 together: the Embarcadero waterfront, an elevated viewpoint, or a long neighborhood dinner. See the New Year's Eve guidance below and keep plans flexible until official details are published.",
        },
      ],
      notes: [
        "Night: San Francisco (second of two SF nights). This is the last hotel night before the January 1 checkout.",
        "A full city day with no intercity driving — getting around is local only. Parking is scarce and expensive; Muni, BART, walking and short rideshares are usually easier than moving the car.",
        "New Year's Eve: streets near the waterfront close to cars and transit runs extended late service in past years. Official Dec 31 2026 (ring in 2027) event details may not be published yet — recheck the city's channels closer to the date.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/San_Francisco_Skyline_%E2%80%94_Twin_Peaks_%286959153448%29.jpg/1280px-San_Francisco_Skyline_%E2%80%94_Twin_Peaks_%286959153448%29.jpg",
        source:
          "Tony Webster / Wikimedia Commons / CC BY 2.0 · https://commons.wikimedia.org/wiki/File:San_Francisco_Skyline_%E2%80%94_Twin_Peaks_(6959153448).jpg",
      },
      theme: {
        key: "city-midnight",
        name: "City & Midnight",
        mood: "city lights into New Year's gold and navy",
      },
      experiences: {
        feeling:
          "A whole day to finally stop driving and belong to one city — bridge to beach to hilltop, then the streets filling for midnight. This is the finale: however the group rings in 2027, the point is that you do it together, somewhere that already feels like yours after a week on the road.",
        viewpoints: [
          {
            title: "Golden Gate Bridge — Battery Spencer & Marshall's Beach",
            detail:
              "Battery Spencer on the Marin side gives the head-on, looking-down-the-deck view; Marshall's Beach, below the Presidio bluffs, frames the towers from the water. Either is the signature SF shot when the fog lifts.",
            source: "https://en.wikipedia.org/wiki/Golden_Gate_Bridge",
          },
          {
            title: "Lands End Trail & Sutro Baths",
            detail:
              "A headland trail through cypress to the concrete ruins of the 1896 Sutro Baths, with the open Pacific and the bridge at your back — free, and one of the wildest-feeling corners of the city.",
            source: "https://en.wikipedia.org/wiki/Lands_End_(San_Francisco)",
          },
          {
            title: "Twin Peaks panorama",
            detail:
              "The highest easy viewpoint in the city: a 360° sweep over the street grid, the bay and both bridges. Best in late light, and a calmer place to see midnight fireworks from a distance than the packed waterfront.",
            source: "https://en.wikipedia.org/wiki/Twin_Peaks_(San_Francisco)",
          },
          {
            title: "Coit Tower & Telegraph Hill",
            detail:
              "Climb the Filbert Street garden steps to the tower for a bay panorama that stitches the whole city together, with the murals inside worth a look on the way up.",
            source: "https://en.wikipedia.org/wiki/Coit_Tower",
          },
        ],
        hiddenGems: [
          {
            title: "Palace of Fine Arts",
            detail:
              "A Roman-style rotunda and colonnade around a quiet lagoon, the last survivor of the 1915 Panama-Pacific Exposition — grand, free and uncrowded compared with the bridge.",
            source: "https://en.wikipedia.org/wiki/Palace_of_Fine_Arts",
          },
          {
            title: "Painted Ladies, Alamo Square",
            detail:
              "The famous row of Victorian houses with the skyline rising behind them, seen from the sloping park lawn — a classic, gentle stop between the bigger viewpoints.",
            source: "https://en.wikipedia.org/wiki/Painted_ladies",
          },
          {
            title: "The Presidio & Golden Gate Park",
            detail:
              "Two huge green anchors: the forested former army post under the bridge, and the park's Japanese Tea Garden and conservatory across town — a slow counterweight to a countdown crowd.",
            source: "https://en.wikipedia.org/wiki/Golden_Gate_Park",
          },
        ],
        foodCulture: [
          {
            title: "Dim sum in Chinatown",
            detail:
              "San Francisco's Chinatown is the oldest in North America; a dim sum meal is both lunch and a walk through living history.",
            source: "https://en.wikipedia.org/wiki/Chinatown,_San_Francisco",
          },
          {
            title: "North Beach, Italian SF",
            detail:
              "An espresso and pastry in the old Italian quarter, then dinner nearby, is the unhurried counterweight to a big NYE night.",
            source: "https://en.wikipedia.org/wiki/North_Beach,_San_Francisco",
          },
          {
            title: "Ferry Building marketplace",
            detail:
              "The restored Ferry Building on the Embarcadero is a food hall of local makers and a farmers' market — an easy grazing lunch with the bay right outside.",
            source: "https://en.wikipedia.org/wiki/San_Francisco_Ferry_Building",
          },
        ],
        nye: [
          {
            spot: "Embarcadero & Ferry Building waterfront",
            detail:
              "The central bayfront between the Ferry Building and the piers is the traditional gathering spot to watch any midnight display over the water. Arrive early and dress in warm layers — December nights on the bay are cold and damp.",
            crowdNote:
              "Expect the largest crowds and heavy foot traffic here; it's energetic and festive but not the place for anyone wanting quiet.",
            source: "https://en.wikipedia.org/wiki/San_Francisco_Ferry_Building",
          },
          {
            spot: "Elevated viewpoints: Twin Peaks or Coit Tower area",
            detail:
              "For a view over the crowds, higher ground across the city lets you see the skyline and any fireworks from a distance, with far more breathing room.",
            crowdNote:
              "Much calmer than the waterfront, but it's dark and cold up high — bring a light and warm clothing, and don't go alone.",
            source: "https://en.wikipedia.org/wiki/Twin_Peaks_(San_Francisco)",
          },
          {
            spot: "Neighborhood option: a North Beach or Chinatown dinner",
            detail:
              "A lower-key alternative: a long celebratory dinner in a lively neighborhood, toasting midnight somewhere warm. Perfect if the group is tired after a week of 5:30am starts.",
            crowdNote:
              "Book ahead — popular restaurants fill fast on NYE. This keeps everyone together and off the cold streets.",
            source: "https://en.wikipedia.org/wiki/North_Beach,_San_Francisco",
          },
          {
            spot: "Getting around and staying safe",
            detail:
              "Plan transport before the night: Muni and BART run extended late-night service on New Year's Eve in past years, and streets near the waterfront close to cars. Agree on a meeting point and keep phones charged in case the group splits up.",
            crowdNote:
              "Rideshare surges and road closures make driving near downtown painful at midnight; transit or walking from a nearby hotel is usually easier.",
            source: "https://www.bart.gov/",
          },
          {
            spot: "An honest note on official plans",
            detail:
              "As of planning, official details for the December 31, 2026 (ring in 2027) celebration — whether there is a fireworks show, and its time and viewing area — may not be published yet. Treat the spots above as reliable gathering places and recheck the city's official channels closer to the date before promising anyone a show.",
            source: "https://sf.gov/",
          },
        ],
      },
    },
    {
      id: "day-checkout",
      dayNumber: 6,
      date: "2027-01-01",
      weekday: "Friday",
      title: "Departure and the missing return leg",
      overnight: null,
      summary:
        "Check out of the San Francisco hotel. This is not a seventh hotel night.",
      legs: [],
      stops: [
        {
          id: "stop-checkout",
          placeId: "san-francisco",
          name: "Check out",
          kind: "departure",
          description:
            "No flight, drive back to Arizona or other return leg is included yet. If you need to be back in Arizona on January 1, the route and pacing need to change before anything is booked.",
        },
      ],
      notes: [
        "Friday, January 1 is checkout and departure. It is not a seventh hotel night.",
      ],
    },
  ],
};

// 4 adults, placeholder people (names to be filled by the group).
export const people: Person[] = [
  {
    id: "person-1",
    name: "Harshith",
    isAdult: true,
    rsvp: "yes",
    canDrive: false,
    avatarColor: "#ef4444",
  },
  {
    id: "person-2",
    name: "Sathwick",
    isAdult: true,
    rsvp: "yes",
    canDrive: true,
    avatarColor: "#3b82f6",
  },
  {
    id: "person-3",
    name: "Surya",
    isAdult: true,
    rsvp: "yes",
    canDrive: false,
    avatarColor: "#22c55e",
  },
  {
    id: "person-4",
    name: "Harika",
    isAdult: true,
    rsvp: "yes",
    canDrive: false,
    avatarColor: "#eab308",
  },
  {
    id: "person-5",
    name: "Ram Kumar",
    isAdult: true,
    rsvp: "yes",
    canDrive: false,
    avatarColor: "#a855f7",
  },
  {
    id: "person-6",
    name: "Madhav",
    isAdult: true,
    rsvp: "yes",
    canDrive: true,
    avatarColor: "#f97316",
  },
  {
    id: "person-7",
    name: "Eswar",
    isAdult: true,
    rsvp: "yes",
    canDrive: true,
    avatarColor: "#14b8a6",
  },
];

// Costs: what is priced and what is not (transcribed exactly).
export const budgetItems: BudgetItem[] = [
  {
    id: "budget-yuma-prison",
    label: "Yuma Territorial Prison (optional)",
    category: "activity",
    priced: true,
    amount: 7,
    notes:
      "Arizona State Parks day-use fee around $7 per vehicle (verify before relying on it). Optional stop on the Day 1 I-8 drive; skip it and the drive costs nothing extra.",
  },
  {
    id: "budget-dunes-permit",
    label: "Imperial Sand Dunes (roadside stop is free)",
    category: "activity",
    priced: true,
    amount: 0,
    notes:
      "Stopping at the I-8 roadside pull-offs is free. The BLM off-road permit ($55/week off-site, $70 on-site, $185 season as of Oct 2025) is only needed to drive vehicles in the fee area — not for a photo stop.",
  },
  {
    id: "budget-balboa",
    label: "Balboa Park grounds",
    category: "activity",
    priced: true,
    amount: 0,
    notes:
      "Free as currently published. Museums, planetarium shows and parking can cost extra.",
  },
  {
    id: "budget-griffith",
    label: "Griffith Observatory building",
    category: "activity",
    priced: true,
    amount: 0,
    notes:
      "Building admission free. Parking is paid and planetarium tickets are separate.",
  },
  {
    id: "budget-hotels",
    label: "Hotels",
    category: "lodging",
    priced: false,
    amount: null,
    notes:
      "A separate verified comparison shows live full-stay prices and terms for 11 options. Nothing is booked.",
  },
  {
    id: "budget-rental",
    label: "Rental car / one-way fee",
    category: "transport",
    priced: false,
    amount: null,
    notes: "Rental car or one-way fee, not priced here.",
  },
  {
    id: "budget-fuel",
    label: "Fuel",
    category: "transport",
    priced: false,
    amount: null,
  },
  {
    id: "budget-parking",
    label: "Parking",
    category: "transport",
    priced: false,
    amount: null,
  },
  {
    id: "budget-food",
    label: "Food",
    category: "food",
    priced: false,
    amount: null,
  },
  {
    id: "budget-attractions",
    label: "Attractions",
    category: "activity",
    priced: false,
    amount: null,
  },
  {
    id: "budget-flights",
    label: "Flights / return journey",
    category: "transport",
    priced: false,
    amount: null,
    notes: "The return journey is not included. There is no whole-trip total yet.",
  },
];

// Car rental / one-way drop-off. This is a one-way draft: pick up in Arizona,
// drop in San Francisco. Nothing is priced yet (per the itinerary); fields are
// manually editable. Dates follow the trip window (checkout Jan 1).
export const rentals: RentalAgreement[] = [
  {
    id: "rental-one-way",
    company: "",
    pickupLocation: "Phoenix, AZ",
    dropoffLocation: "San Francisco, CA",
    pickupDate: "2026-12-27",
    dropoffDate: "2027-01-01",
    baseRate: null,
    oneWayDropFee: null,
    notes:
      "One-way rental draft. Returning the car in San Francisco can avoid city parking on the final night; rental terms and drop fees are not priced yet.",
  },
];

// Seasonal checks and warnings.
export const weatherCards: WeatherCard[] = [
  {
    id: "weather-i8-drive",
    location: "Day 1 I-8 drive (Phoenix -> San Diego)",
    date: "2026-12-27",
    guidance:
      "Recheck the forecast 24-48 hours before driving, especially the mountain grade west of the Imperial Valley.",
    warnings: [
      "Fuel in Phoenix and again in Yuma; desert stretches between towns are long and services are sparse.",
      "The I-8 In-Ko-Pah mountain grade near San Diego can see wind, fog or rare ice in winter.",
      "The Imperial Sand Dunes roadside pull-offs are free; the BLM permit only applies to off-road driving in the fee area.",
    ],
  },
  {
    id: "weather-nye",
    location: "San Francisco New Year's Eve",
    date: "2026-12-31",
    guidance:
      "Fireworks are not locked in. Official details for the December 31, 2026 (ring in 2027) celebration may not be published yet; recheck the Downtown SF organizer page closer to the date.",
    warnings: [
      "This itinerary does not promise a 2027 fireworks show, time or viewing area.",
    ],
  },
];

// Packing / preparation checklist: general winter road-trip gear for a long
// desert drive and cool, damp coastal nights (San Diego -> San Francisco in
// late December). Add or edit items once the group confirms the plan.
export const checklistItems: ChecklistItem[] = [
  {
    id: "check-layers",
    label: "Layers (warm clothing for cool coastal nights)",
    category: "Winter road-trip gear",
    checked: false,
  },
  {
    id: "check-food",
    label: "Snacks and food for the desert stretches",
    category: "Winter road-trip gear",
    checked: false,
  },
  {
    id: "check-water",
    label: "Water",
    category: "Winter road-trip gear",
    checked: false,
  },
  {
    id: "check-charger",
    label: "Phone chargers and a car charger",
    category: "Winter road-trip gear",
    checked: false,
  },
  {
    id: "check-flashlight",
    label: "Flashlight",
    category: "Winter road-trip gear",
    checked: false,
  },
  {
    id: "check-rain",
    label: "Rain jacket (coastal / Big Sur weather)",
    category: "Winter road-trip gear",
    checked: false,
  },
];

// Open decisions: what turns this into a bookable plan.
export const openDecisions: OpenDecision[] = [
  {
    id: "decision-drive-whole-route",
    question: "Confirm which of the seven travelers will share the driving.",
    detail: "The trip starts in Phoenix on Dec 27 and runs the coast up to San Francisco.",
    resolved: false,
  },
  {
    id: "decision-budget",
    question: "Set a whole-trip budget and identify any must-pay experiences.",
    resolved: false,
  },
  {
    id: "decision-return-leg",
    question:
      "Decide whether January 1 means flying home, driving back or continuing elsewhere.",
    resolved: false,
  },
];

// Sample gallery state. These are placeholders (url: null) so the gallery and
// the public Moments recap have per-day / per-place content to render in mock
// mode, before any real photo is uploaded. Captions map to the itinerary's
// anchor stops; real uploads replace this once Supabase Storage is configured.
export const photos: Photo[] = [
  {
    id: "photo-imperial-dunes",
    url: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Imperial_Sand_Dunes_in_California_%2830525834501%29.jpg",
    caption: "Imperial Sand Dunes along I-8",
    dayId: "day-1",
    placeId: "imperial-dunes",
    source:
      "mypubliclands (BLM) / Wikimedia Commons / Public domain \u00b7 https://commons.wikimedia.org/wiki/File:Imperial_Sand_Dunes_in_California_(30525834501).jpg",
  },
  {
    id: "photo-yuma-prison",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Yuma-Yuma_Territorial_Prison-1875-5.jpg/1280px-Yuma-Yuma_Territorial_Prison-1875-5.jpg",
    caption: "Yuma Territorial Prison State Historic Park",
    dayId: "day-1",
    placeId: "yuma-prison",
    source:
      "Marine 69-71 / Wikimedia Commons / CC BY-SA 4.0 \u00b7 https://commons.wikimedia.org/wiki/File:Yuma-Yuma_Territorial_Prison-1875-5.jpg",
  },
  {
    id: "photo-gaslamp",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/San_Diego_%28California%2C_USA%29%2C_Gaslamp_Quarter_--_2012_--_5411.jpg/1280px-San_Diego_%28California%2C_USA%29%2C_Gaslamp_Quarter_--_2012_--_5411.jpg",
    caption: "Gaslamp Quarter, San Diego",
    dayId: "day-1",
    placeId: "gaslamp-quarter",
    source:
      "Dietmar Rabich / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:San_Diego_(California,_USA),_Gaslamp_Quarter_--_2012_--_5411.jpg",
  },
  {
    id: "photo-sunset-cliffs",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Sunset_Cliffs_San_Diego_2013.jpg/1280px-Sunset_Cliffs_San_Diego_2013.jpg",
    caption: "Sunset Cliffs Natural Park, Point Loma",
    dayId: "day-1",
    placeId: "san-diego",
    source:
      "Tuxyso / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Sunset_Cliffs_San_Diego_2013.jpg",
  },
  {
    id: "photo-balboa",
    url: null,
    caption: "Evening walk through Balboa Park, San Diego",
    dayId: "day-1",
    placeId: "balboa-park",
  },
  {
    id: "photo-griffith",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Griffith_Observatory_-_Dusk.jpg/1280px-Griffith_Observatory_-_Dusk.jpg",
    caption: "Griffith Observatory at dusk",
    dayId: "day-3",
    placeId: "griffith-observatory",
    source:
      "Jeremye77 / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Griffith_Observatory_-_Dusk.jpg",
  },
  {
    id: "photo-cannery-row",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Cannery_Row%2C_Monterey%2C_California.jpg/1280px-Cannery_Row%2C_Monterey%2C_California.jpg",
    caption: "Cannery Row waterfront, Monterey",
    dayId: "day-4",
    placeId: "cannery-row",
    source:
      "Lance Vanlewen / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Cannery_Row,_Monterey,_California.jpg",
  },
  {
    id: "photo-carmel",
    url: null,
    caption: "Pacific sunset at Carmel-by-the-Sea",
    dayId: "day-4",
    placeId: "carmel",
  },
  {
    id: "photo-bixby-bridge",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Bixby_Creek_Bridge_May_2011_001.jpg/1280px-Bixby_Creek_Bridge_May_2011_001.jpg",
    caption: "Bixby Creek Bridge on Big Sur's Highway 1",
    dayId: "day-5",
    placeId: "bixby-bridge",
    source:
      "King of Hearts / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Bixby_Creek_Bridge_May_2011_001.jpg",
  },
  {
    id: "photo-mcway-falls",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/McWay_Falls_Big_Sur_May_2011_001.jpg/1280px-McWay_Falls_Big_Sur_May_2011_001.jpg",
    caption: "McWay Falls dropping onto its hidden cove",
    dayId: "day-5",
    placeId: "mcway-falls",
    source:
      "King of Hearts / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:McWay_Falls_Big_Sur_May_2011_001.jpg",
  },
  {
    id: "photo-golden-gate",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach%2C_March_2018.jpg/1280px-Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach%2C_March_2018.jpg",
    caption: "Golden Gate Bridge from Marshall's Beach, San Francisco",
    dayId: "day-5",
    placeId: "golden-gate",
    source:
      "Frank Schulenburg / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach,_March_2018.jpg",
  },
  {
    id: "photo-santa-monica",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Santa_Monica_pier%2C_dusk.jpg/1280px-Santa_Monica_pier%2C_dusk.jpg",
    caption: "Santa Monica Pier at dusk, the Pacific end of Route 66",
    dayId: "day-3",
    placeId: "santa-monica-pier",
    source:
      "Boqiang Liao / Wikimedia Commons / CC BY-SA 2.0 · https://commons.wikimedia.org/wiki/File:Santa_Monica_pier,_dusk.jpg",
  },
  {
    id: "photo-venice-beach",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Venice_Beach_Boardwalk_Los_Angeles_2019.jpg/1280px-Venice_Beach_Boardwalk_Los_Angeles_2019.jpg",
    caption: "Venice Beach boardwalk, Los Angeles",
    dayId: "day-3",
    placeId: "venice-beach",
    source:
      "Steven Lek / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Venice_Beach_Boardwalk_Los_Angeles_2019.jpg",
  },
  {
    id: "photo-getty",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/View_of_Los_Angeles%2C_Getty_Center%2C_Los_Angeles%2C_California_%283125794604%29.jpg/1280px-View_of_Los_Angeles%2C_Getty_Center%2C_Los_Angeles%2C_California_%283125794604%29.jpg",
    caption: "Los Angeles from the Getty Center",
    dayId: "day-3",
    placeId: "getty-center",
    source:
      "Ken Lund / Wikimedia Commons / CC BY-SA 2.0 · https://commons.wikimedia.org/wiki/File:View_of_Los_Angeles,_Getty_Center,_Los_Angeles,_California_(3125794604).jpg",
  },
  {
    id: "photo-sf-battery-spencer",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Golden_Gate_Bridge_from_Battery_Spencer.jpg/1280px-Golden_Gate_Bridge_from_Battery_Spencer.jpg",
    caption: "Golden Gate Bridge from Battery Spencer",
    dayId: "day-sf-full",
    placeId: "golden-gate",
    source:
      "Wattewyl / Wikimedia Commons / CC BY 3.0 · https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_from_Battery_Spencer.jpg",
  },
  {
    id: "photo-sf-lands-end",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Sutro_Baths_ruins.jpg/1280px-Sutro_Baths_ruins.jpg",
    caption: "Sutro Baths ruins at Lands End, San Francisco",
    dayId: "day-sf-full",
    placeId: "lands-end",
    source:
      "Cullen328 / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Sutro_Baths_ruins.jpg",
  },
  {
    id: "photo-sf-palace",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Palace_of_Fine_Arts_San_Francisco_January_2014_003.jpg/1280px-Palace_of_Fine_Arts_San_Francisco_January_2014_003.jpg",
    caption: "Palace of Fine Arts, San Francisco",
    dayId: "day-sf-full",
    placeId: "palace-of-fine-arts",
    source:
      "King of Hearts / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Palace_of_Fine_Arts_San_Francisco_January_2014_003.jpg",
  },
  {
    id: "photo-sf-painted-ladies",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/San_Francisco_%28CA%2C_USA%29%2C_Painted_Ladies_--_2022_--_3055.jpg/1280px-San_Francisco_%28CA%2C_USA%29%2C_Painted_Ladies_--_2022_--_3055.jpg",
    caption: "The Painted Ladies and skyline from Alamo Square",
    dayId: "day-sf-full",
    placeId: "alamo-square",
    source:
      "Dietmar Rabich / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:San_Francisco_(CA,_USA),_Painted_Ladies_--_2022_--_3055.jpg",
  },
  {
    id: "photo-sf-chinatown",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Dragon_Gate%2C_Chinatown%2C_SF_3_%28cropped%29.JPG/1280px-Dragon_Gate%2C_Chinatown%2C_SF_3_%28cropped%29.JPG",
    caption: "Dragon Gate, the entrance to Chinatown, San Francisco",
    dayId: "day-sf-full",
    placeId: "chinatown",
    source:
      "BrokenSphere / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Dragon_Gate,_Chinatown,_SF_3_(cropped).JPG",
  },
  {
    id: "photo-sf-skyline",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/San_Francisco_Skyline_%E2%80%94_Twin_Peaks_%286959153448%29.jpg/1280px-San_Francisco_Skyline_%E2%80%94_Twin_Peaks_%286959153448%29.jpg",
    caption: "San Francisco skyline at dusk from Twin Peaks",
    dayId: "day-sf-full",
    placeId: "twin-peaks",
    source:
      "Tony Webster / Wikimedia Commons / CC BY 2.0 · https://commons.wikimedia.org/wiki/File:San_Francisco_Skyline_%E2%80%94_Twin_Peaks_(6959153448).jpg",
  },
];
