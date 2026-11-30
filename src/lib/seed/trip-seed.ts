// Seed data for the Phoenix -> San Francisco trip.
// SINGLE SOURCE OF TRUTH for the itinerary. Mined from ROADTRIP-PLAN.md.
// The day-by-day backbone is the finalized one: 2 San Diego nights, a scenic
// PCH morning drive to Los Angeles, an LA morning of sightseeing then an
// afternoon drive to San Francisco, and 2 San Francisco nights (a full
// discover-the-city day capped by New Year's Eve). Big Sur, McWay Falls and the
// Monterey overnight are NOT part of this trip. Do not invent figures; prices,
// times and closures flagged "unverified" in the research stay flagged here.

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
      "Historic Colorado River crossing roughly halfway along I-8; the natural lunch and leg-stretch stop with the Territorial Prison above the river.",
  },
  {
    id: "yuma-prison",
    name: "Yuma Territorial Prison State Historic Park",
    city: "Yuma, AZ",
    lat: 32.7295,
    lng: -114.6158,
    category: "sightseeing",
    description:
      "Old Wild-West prison on a bluff over the Colorado River, now an Arizona state historic park. The one paid Yuma highlight.",
  },
  {
    id: "yuma-gateway-park",
    name: "Gateway Park & Pivot Point Plaza",
    city: "Yuma, AZ",
    lat: 32.7293,
    lng: -114.6202,
    category: "park",
    description:
      "Free riverfront park by the 1915 Ocean-to-Ocean Bridge and a 1907 locomotive, with a river beach.",
  },
  {
    id: "imperial-dunes",
    name: "Imperial Sand Dunes",
    city: "Imperial County, CA",
    lat: 32.9732,
    lng: -115.1731,
    category: "viewpoint",
    description:
      "The largest sand-dune system in California, running along I-8 just inside the state line. Roadside viewing from the pull-offs is free; the off-road fee area needs a BLM permit the group does not buy.",
  },
  {
    id: "osborne-overlook",
    name: "Osborne Overlook",
    city: "Imperial County, CA",
    lat: 32.9216,
    lng: -115.1,
    category: "viewpoint",
    description:
      "Free CA-78 overlook across the Imperial Sand Dunes, with a 2-hour parking limit and a short on-foot dune walk.",
  },
  {
    id: "old-plank-road",
    name: "Old Plank Road",
    city: "Imperial County, CA",
    lat: 32.7473,
    lng: -114.9735,
    category: "sightseeing",
    description:
      "Preserved stretch of the 1915 wooden plank road across the dunes, off Grays Well Road near I-8. Free.",
  },
  {
    id: "san-diego",
    name: "San Diego",
    city: "San Diego, CA",
    lat: 32.7157,
    lng: -117.1611,
    category: "city",
  },
  {
    id: "la-jolla-cove",
    name: "La Jolla Cove & Coast Walk Trail",
    city: "San Diego, CA",
    lat: 32.8508,
    lng: -117.2713,
    category: "viewpoint",
    description:
      "Sea lions, sandstone cliffs and tidepools above a tiny cove; the free Coast Walk Trail runs the bluff. Go early for parking.",
  },
  {
    id: "sunny-jims",
    name: "Sunny Jim's Sea Cave",
    city: "San Diego, CA",
    lat: 32.8497,
    lng: -117.2724,
    category: "activity",
    description:
      "A sea cave reached by 145 steps from The Cave Store in La Jolla. Optional paid stop, tickets at the door.",
  },
  {
    id: "mount-soledad",
    name: "Mount Soledad",
    city: "San Diego, CA",
    lat: 32.8397,
    lng: -117.2453,
    category: "viewpoint",
    description:
      "Free 360-degree panorama over La Jolla, the coast and the city from the veterans memorial.",
  },
  {
    id: "balboa-park",
    name: "Balboa Park",
    city: "San Diego, CA",
    lat: 32.7341,
    lng: -117.1446,
    category: "park",
    description:
      "Grounds and gardens free to walk; museums and parking can cost extra. Parking Level 3 is free for the first 3 hours.",
  },
  {
    id: "chicano-park",
    name: "Chicano Park",
    city: "San Diego, CA",
    lat: 32.7006,
    lng: -117.1428,
    category: "sightseeing",
    description:
      "Barrio Logan park under the Coronado Bridge pillars, home to the largest collection of outdoor Chicano murals. Free.",
  },
  {
    id: "cabrillo-national-monument",
    name: "Cabrillo National Monument",
    city: "San Diego, CA",
    lat: 32.6722,
    lng: -117.2413,
    category: "national-park",
    description:
      "Point Loma lighthouse, bay panorama and tidepools. $20 per vehicle (valid 7 days); entry before 5pm. Tidepools are worth it only near low tide.",
  },
  {
    id: "sunset-cliffs",
    name: "Sunset Cliffs Natural Park",
    city: "San Diego, CA",
    lat: 32.7157,
    lng: -117.2545,
    category: "viewpoint",
    description:
      "Sandstone bluffs over the ocean in Point Loma, made for a free arrival-evening or beach-day sunset.",
  },
  {
    id: "las-cuatro-milpas",
    name: "Las Cuatro Milpas",
    city: "San Diego, CA",
    lat: 32.6973,
    lng: -117.1402,
    category: "food",
    description:
      "Barrio Logan taqueria, tamales and tacos around $6-11 per person. A cheap group lunch.",
  },
  {
    id: "spruce-street-bridge",
    name: "Spruce Street Suspension Bridge",
    city: "San Diego, CA",
    lat: 32.7366,
    lng: -117.1664,
    category: "sightseeing",
    description:
      "A 1912 pedestrian suspension footbridge, 375 ft over a canyon in Bankers Hill. Free hidden gem.",
  },
  {
    id: "pacific-coast-highway",
    name: "Pacific Coast Highway (Highway 1)",
    city: "Southern California coast",
    lat: 33.4166,
    lng: -117.6093,
    category: "scenic-drive",
    description:
      "The coastal route north from San Diego through Del Mar, Encinitas, Carlsbad, San Clemente and Laguna Beach, driven in the morning for the best light.",
  },
  {
    id: "laguna-beach",
    name: "Laguna Beach",
    city: "Laguna Beach, CA",
    lat: 33.5422,
    lng: -117.7831,
    category: "viewpoint",
    description:
      "Coves, tide pools and bluff-top viewpoints (Heisler Park, Main Beach) along Highway 1; the highlight of the PCH leg and a pier/waterfront lunch stop.",
  },
  {
    id: "los-angeles",
    name: "Los Angeles",
    city: "Los Angeles, CA",
    lat: 34.0522,
    lng: -118.2437,
    category: "city",
  },
  {
    id: "griffith-observatory",
    name: "Griffith Observatory",
    city: "Los Angeles, CA",
    lat: 34.1184,
    lng: -118.3004,
    category: "sightseeing",
    description:
      "Exhibits, the Hollywood Sign from the west terrace and a sunset over the LA basin. Building admission free; parking paid, planetarium tickets separate. Closed Mondays; open Tuesday from noon.",
  },
  {
    id: "lake-hollywood-park",
    name: "Lake Hollywood Park",
    city: "Los Angeles, CA",
    lat: 34.1261,
    lng: -118.3209,
    category: "viewpoint",
    description:
      "Free grassy park with one of the closest straight-on views of the Hollywood Sign.",
  },
  {
    id: "santa-monica-pier",
    name: "Santa Monica Pier",
    city: "Santa Monica, CA",
    lat: 34.0094,
    lng: -118.4973,
    category: "sightseeing",
    description: "Historic 1909 pier marking the Pacific end of Route 66. Free to walk.",
  },
  {
    id: "venice-beach",
    name: "Venice Beach boardwalk",
    city: "Venice, Los Angeles, CA",
    lat: 33.985,
    lng: -118.4695,
    category: "neighborhood",
    description: "The Ocean Front Walk: skate park, murals, muscle beach and vendors. Free.",
  },
  {
    id: "getty-center",
    name: "The Getty Center",
    city: "Los Angeles, CA",
    lat: 34.0777,
    lng: -118.4741,
    category: "sightseeing",
    description:
      "Hilltop art museum with gardens and basin-to-ocean views. Admission free; parking paid, with a tram up from the lot.",
  },
  {
    id: "san-francisco",
    name: "San Francisco",
    city: "San Francisco, CA",
    lat: 37.7749,
    lng: -122.4194,
    category: "city",
  },
  {
    id: "battery-spencer",
    name: "Battery Spencer / Marin Headlands",
    city: "Marin Headlands, CA",
    lat: 37.8324,
    lng: -122.4852,
    category: "viewpoint",
    description:
      "The classic head-on Golden Gate Bridge and skyline shot from the Marin side, best in morning light. Free; tiny lot fills early.",
  },
  {
    id: "golden-gate",
    name: "Golden Gate Bridge",
    city: "San Francisco, CA",
    lat: 37.8199,
    lng: -122.4783,
    category: "sightseeing",
  },
  {
    id: "palace-of-fine-arts",
    name: "Palace of Fine Arts",
    city: "San Francisco, CA",
    lat: 37.8029,
    lng: -122.4484,
    category: "sightseeing",
    description: "The last structure of the 1915 world's fair: a rotunda and colonnade around a lagoon. Free.",
  },
  {
    id: "lands-end",
    name: "Lands End & Sutro Baths",
    city: "San Francisco, CA",
    lat: 37.7805,
    lng: -122.5119,
    category: "trail",
    description: "Headland trail through cypress to the ruins of the Sutro Baths, with bridge views. Free.",
  },
  {
    id: "presidio-tunnel-tops",
    name: "Presidio Tunnel Tops",
    city: "San Francisco, CA",
    lat: 37.8012,
    lng: -122.4662,
    category: "park",
    description: "Park deck over the tunnels with a Golden Gate Bridge view. Free.",
  },
  {
    id: "alamo-square",
    name: "Painted Ladies, Alamo Square",
    city: "San Francisco, CA",
    lat: 37.7764,
    lng: -122.4329,
    category: "sightseeing",
    description: "The row of Victorian houses framed by the downtown skyline, from the park lawn. Free, best at golden hour.",
  },
  {
    id: "twin-peaks",
    name: "Twin Peaks",
    city: "San Francisco, CA",
    lat: 37.7544,
    lng: -122.4477,
    category: "viewpoint",
    description: "The highest easy viewpoint in the city; a 360-degree panorama over the bay. Free.",
  },
  {
    id: "coit-tower",
    name: "Coit Tower",
    city: "San Francisco, CA",
    lat: 37.8024,
    lng: -122.4058,
    category: "sightseeing",
    description: "Telegraph Hill landmark reached by the Filbert Street garden steps; murals inside.",
  },
  {
    id: "chinatown",
    name: "Chinatown",
    city: "San Francisco, CA",
    lat: 37.7941,
    lng: -122.4078,
    category: "neighborhood",
    description: "The oldest Chinatown in North America; Good Mong Kok Bakery dim sum $5-8pp, cash only.",
  },
  {
    id: "north-beach",
    name: "North Beach",
    city: "San Francisco, CA",
    lat: 37.8003,
    lng: -122.4103,
    category: "neighborhood",
    description: "San Francisco's Italian quarter of cafes and bakeries, next to Chinatown.",
  },
  {
    id: "ferry-building",
    name: "Ferry Building & Embarcadero",
    city: "San Francisco, CA",
    lat: 37.7955,
    lng: -122.3937,
    category: "sightseeing",
    description: "The Ferry Building marketplace and the bay-front promenade; the NYE fireworks are just south of here.",
  },
  {
    id: "fishermans-wharf",
    name: "Fisherman's Wharf & Pier 39",
    city: "San Francisco, CA",
    lat: 37.8087,
    lng: -122.4098,
    category: "sightseeing",
    description: "Pier 39 sea lions (winter peak) and Boudin sourdough clam chowder (~$13pp).",
  },
  {
    id: "lombard-street",
    name: "Lombard Street",
    city: "San Francisco, CA",
    lat: 37.8021,
    lng: -122.4187,
    category: "sightseeing",
    description: "The famously crooked, switchbacked block on Russian Hill. Free to walk.",
  },
  {
    id: "tiled-steps",
    name: "16th Avenue Tiled Steps",
    city: "San Francisco, CA",
    lat: 37.7564,
    lng: -122.4711,
    category: "sightseeing",
    description: "A 163-step mosaic staircase in the Golden Gate Heights neighborhood. Free photo-spot hidden gem.",
  },
];

export const trip: Trip = {
  id: "az-to-sf-2026",
  title: "Phoenix to San Francisco",
  subtitle: "Dec 27-Jan 1 · 5 nights · 7 friends",
  startDate: "2026-12-27",
  endDate: "2026-12-31", // last hotel night (second SF night / New Year's Eve)
  checkoutDate: "2027-01-01",
  nights: 5,
  travelerCount: 7,
  roomSetup: "2 rooms · 2 queen beds each · split 4 + 3",
  // Intercity legs: Day 1 Phoenix->Yuma->Dunes->SD (185+22+150=357) +
  // Day 3 SD->LA via PCH (~105) + Day 4 LA->SF (~385). Days 2 and 5 are full
  // local days with no intercity driving; Day 6 is checkout.
  totalIntercityMiles: 847,
  // Sum of per-leg low-bound hours: 2.75 + 0.5 + 2.25 + 3.5 + 5.5 = 14.5.
  totalDrivingHours: 14.5,
  pace: "An easy desert run to the coast, two days to settle into San Diego, a scenic morning up the Pacific Coast Highway to LA, then a long evening push to San Francisco for a full discover-the-city day and New Year's Eve.",
  bookingStatus: "Nothing booked. This is a planning draft.",
  overnightSummary: "San Diego 2 · Los Angeles 1 · San Francisco 2",
  days: [
    {
      id: "day-1-sandiego",
      dayNumber: 1,
      date: "2026-12-27",
      weekday: "Sunday",
      title: "Desert to the Pacific: Phoenix → Yuma → Imperial Dunes → San Diego",
      overnight: "San Diego",
      summary:
        "Phoenix → Yuma → Imperial Sand Dunes → San Diego via I-8 · about 5.5-6.5 hr driving · ~357 mi. Breakfast and fuel in Phoenix, a Colorado-River half-day in Yuma, free dune pull-offs, and a soft-landing taco dinner in San Diego by early evening.",
      legs: [
        {
          id: "leg-1a",
          from: "Phoenix",
          to: "Yuma",
          miles: 185,
          driveTime: "about 2 hr 45 min",
          driveTimeHoursLow: 2.75,
          driveTimeHoursHigh: 3,
          departTime: "7:30am",
          notes:
            "West on I-10 to AZ-85 at Gila Bend, then I-8 to Yuma — roughly 185 mi and about 2 hr 45 min. Breakfast and fuel in Phoenix before leaving; services thin out across the desert. Arrive Yuma around 10:15am.",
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
            "Continue west on I-8 across the California line to the dune pull-offs (Osborne Overlook off CA-78, Old Plank Road off Grays Well Rd). Roadside photo stops only — the rental stays on pavement.",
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
            "I-8 climbs the In-Ko-Pah grade out of the Imperial Valley and drops toward San Diego, arriving around 5:30pm. The mountain summit can see wind, fog or rare ice in winter — recheck the forecast 24-48 hr ahead.",
        },
      ],
      stops: [
        {
          id: "stop-1-phoenix",
          placeId: "phoenix",
          name: "Leave Phoenix",
          kind: "departure",
          time: "7:30am",
          description:
            "Breakfast and fuel in Phoenix first, then head down I-8 by 7:30am. Exact pickup point can shift the mileage slightly.",
        },
        {
          id: "stop-1-yuma-prison",
          placeId: "yuma-prison",
          name: "Yuma Territorial Prison",
          kind: "activity",
          time: "~10:30am",
          description:
            "The Wild-West prison on a bluff over the Colorado River — cells, the Dark Cell and a guard-tower river view. $10 per adult (the one paid Yuma highlight); winter hours usually 9am-4:30pm.",
        },
        {
          id: "stop-1-yuma-gateway",
          placeId: "yuma-gateway-park",
          name: "Gateway Park & Pivot Point Plaza",
          kind: "sightseeing",
          time: "~11:45am",
          description:
            "Free riverfront walk at the 1915 Ocean-to-Ocean Bridge and a 1907 locomotive, with a river beach.",
        },
        {
          id: "stop-1-yuma-lunch",
          placeId: "yuma",
          name: "Flexible Yuma lunch (Main St / Lutes Casino)",
          kind: "meal",
          time: "~12:30pm",
          description:
            "A casual lunch around Main Street, roughly $10-15pp — Lutes Casino is the classic cheap group option (its hours are not verified; have a backup). Street parking downtown is free.",
        },
        {
          id: "stop-1-dunes",
          placeId: "osborne-overlook",
          name: "Imperial Sand Dunes — Osborne Overlook & Old Plank Road",
          kind: "sightseeing",
          time: "~2:30pm",
          description:
            "Osborne Overlook (free, 2-hour parking) for the panorama and a short dune walk, plus the preserved 1915 Old Plank Road. No BLM permit needed to stop and look — that only covers off-road driving in the fee area, which the group does not do.",
        },
        {
          id: "stop-1-san-diego",
          placeId: "san-diego",
          name: "Arrive San Diego",
          kind: "checkin",
          time: "~5:30pm",
          description:
            "Check in after the drive over the mountains, then a soft-landing taco dinner near the hotel. The real San Diego day is tomorrow.",
        },
      ],
      notes: [
        "Night 1: San Diego (first of two San Diego nights). An easy ~357-mi run down I-8 with a Yuma half-day and dune pull-offs.",
        "Fuel in Phoenix and again in Yuma; the desert stretches between towns are long and services are sparse.",
        "Jector's Burritos (a cash-only breakfast option in Yuma) has hours that are not verified — have a backup if it is closed early on a Sunday.",
        "The Imperial Sand Dunes roadside pull-offs are free. Do NOT buy the BLM off-road permit ($55-185) and do NOT drive the rental onto the sand — a 2WD gets stuck, with no gas, water or cell signal. Stay on CA-78, I-8 and paved shoulders.",
        "Winter driving: the I-8 In-Ko-Pah grade west of the Imperial Valley can see wind, fog or rare ice near the summit. Recheck the forecast 24-48 hr before driving.",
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
          "The trip opens with wide-open southwestern desert and ends the same day on the Pacific. A relaxed Yuma half-day and a dune pull-off set a loose tone, and San Diego's salt air is the reward at the end of the drive.",
        viewpoints: [
          {
            title: "Imperial Sand Dunes along I-8",
            detail:
              "The largest dune system in California rolls right up to the highway near the state line. Osborne Overlook and the pull-offs give you the view without the off-road fee — the rental never touches the sand.",
            source: "https://www.blm.gov/visit/imperial-sand-dunes",
          },
          {
            title: "In-Ko-Pah mountain grade",
            detail:
              "West of the Imperial Valley, I-8 climbs through a boulder-strewn pass before dropping toward San Diego — a dramatic change of scenery after hours of flat desert.",
            source: "https://en.wikipedia.org/wiki/Interstate_8",
          },
        ],
        hiddenGems: [
          {
            title: "Old Plank Road",
            detail:
              "A preserved stretch of the 1915 wooden plank road that once crossed the dunes, just off Grays Well Road — a quick, free, genuinely odd piece of highway history.",
            source: "https://en.wikipedia.org/wiki/Plank_Road_(California)",
          },
          {
            title: "Gateway Park & Pivot Point, Yuma",
            detail:
              "The free riverfront at the 1915 Ocean-to-Ocean Bridge and a 1907 locomotive — an easy leg-stretch by the Colorado River between the prison and lunch.",
            source: "https://en.wikipedia.org/wiki/Yuma,_Arizona",
          },
        ],
        foodCulture: [
          {
            title: "A Colorado-River lunch in Yuma",
            detail:
              "Yuma is the midway anchor of the drive and the country's winter-lettuce capital; a casual Main Street lunch (Lutes Casino is the cheap group pick) breaks the desert run roughly in half.",
            source: "https://en.wikipedia.org/wiki/Yuma,_Arizona",
          },
          {
            title: "A soft-landing San Diego taco dinner",
            detail:
              "The city's border-shaped taco culture fits the easy arrival mood better than anything formal — keep the first night low-key before a full beach day tomorrow.",
            source: "https://en.wikipedia.org/wiki/San_Diego",
          },
        ],
      },
    },
    {
      id: "day-2-sandiego",
      dayNumber: 2,
      date: "2026-12-28",
      weekday: "Monday",
      title: "A full San Diego beach day",
      overnight: "San Diego",
      summary:
        "No long drive — a full San Diego beach day. Monday absorbs the Griffith-closed-Mondays problem harmlessly. La Jolla and the coast in the morning, Barrio Logan lunch, Balboa Park and Chicano Park, Cabrillo before 5pm, and Sunset Cliffs at sunset.",
      legs: [],
      stops: [
        {
          id: "stop-2-la-jolla",
          placeId: "la-jolla-cove",
          name: "La Jolla Cove & Coast Walk Trail",
          kind: "sightseeing",
          time: "Morning",
          description:
            "Start at the cove for sea lions and cliff views, with the free Coast Walk Trail along the bluff. Go early for parking (arrive by 9am).",
        },
        {
          id: "stop-2-sunny-jims",
          placeId: "sunny-jims",
          name: "Sunny Jim's Sea Cave (optional)",
          kind: "flex",
          time: "Morning",
          description:
            "145 steps down to a sea cave from The Cave Store. Optional paid add-on: $13 per adult at the door — skip if the budget is tight.",
        },
        {
          id: "stop-2-soledad",
          placeId: "mount-soledad",
          name: "Mount Soledad",
          kind: "sightseeing",
          time: "Late morning",
          description:
            "A free 360-degree panorama over La Jolla, the coast and the city before heading to lunch.",
        },
        {
          id: "stop-2-lunch",
          placeId: "las-cuatro-milpas",
          name: "Lunch — Las Cuatro Milpas, Barrio Logan",
          kind: "meal",
          time: "Midday",
          description:
            "Tamales and tacos around $6-11 per person — the cheap group option. Oscar's Mexican Seafood is an under-$15pp alternative.",
        },
        {
          id: "stop-2-balboa-chicano",
          placeId: "balboa-park",
          name: "Balboa Park grounds & Chicano Park",
          kind: "sightseeing",
          time: "Afternoon",
          description:
            "Free to walk the park grounds and the Chicano Park murals in Barrio Logan. Parking $10-16; Balboa Level 3 is free for the first 3 hours.",
        },
        {
          id: "stop-2-cabrillo",
          placeId: "cabrillo-national-monument",
          name: "Cabrillo National Monument",
          kind: "activity",
          time: "Before 5pm",
          description:
            "Point Loma lighthouse, bay panorama and tidepools. $20 per vehicle (about $3pp split 7 ways), entry before 5pm. Check the morning's low-tide time — the tidepools are only worth it near low tide.",
        },
        {
          id: "stop-2-sunset-cliffs",
          placeId: "sunset-cliffs",
          name: "Sunset Cliffs at sunset",
          kind: "sightseeing",
          time: "~4:50pm",
          description:
            "Free sandstone bluffs for sunset. Parking is tight on the residential streets along Ladera St — drop the group and have one person park.",
        },
      ],
      notes: [
        "Night 2: San Diego (second of two San Diego nights). A full local beach day, no intercity driving.",
        "Spending Monday in San Diego absorbs the Griffith-closed-Mondays problem — Griffith comes on Tuesday instead.",
        "Children's Pool is closed Dec 15-May 15 (pupping season). Torrey Pines Reserve trails are closed Sep 22-Mar 1, though the beach below stays open.",
        "Gray-whale season runs late December to mid-March — watch from Cabrillo or Sunset Cliffs.",
        "Check the San Diego tide table that morning before committing to the Cabrillo tidepools.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/9/91/La_Jolla_Cove.jpg",
        source:
          "Kosigrim / Wikimedia Commons / Public domain · https://commons.wikimedia.org/wiki/File:La_Jolla_Cove.jpg",
      },
      theme: {
        key: "canyon-to-coast",
        name: "San Diego Shoreline",
        mood: "sunlit sandstone and Pacific blue",
      },
      experiences: {
        feeling:
          "A whole day to belong to the coast before the road starts again: cliffs and sea lions in the morning, cheap tacos at midday, murals and a lighthouse in the afternoon, and the sun dropping into the Pacific off Sunset Cliffs.",
        viewpoints: [
          {
            title: "La Jolla Cove & Coast Walk Trail",
            detail:
              "Sea lions hauled out on the rocks, sandstone cliffs and a free bluff-top trail — the signature San Diego morning. Arrive early; parking is the hard part.",
            source: "https://en.wikipedia.org/wiki/La_Jolla",
          },
          {
            title: "Mount Soledad panorama",
            detail:
              "A free 360-degree view from the veterans memorial that stitches La Jolla, the coast and downtown together in one sweep.",
            source: "https://en.wikipedia.org/wiki/Mount_Soledad",
          },
          {
            title: "Sunset Cliffs at sunset",
            detail:
              "Point Loma's sandstone bluffs face straight west — no ticket, no gate, just the horizon. Bring a blanket and arrive well before 4:50pm for parking.",
            source: "https://www.sandiego.gov/park-and-recreation/parks/regional/shoreline/sunset",
          },
        ],
        hiddenGems: [
          {
            title: "Spruce Street Suspension Bridge",
            detail:
              "A 1912 pedestrian footbridge, 375 ft across a canyon in Bankers Hill — a swaying, free, quietly thrilling detour between the bigger stops.",
            source: "https://en.wikipedia.org/wiki/Spruce_Street_Pedestrian_Bridge",
          },
          {
            title: "Chicano Park murals",
            detail:
              "Under the Coronado Bridge pillars in Barrio Logan, the largest collection of outdoor Chicano murals in the country — free, and right by the Las Cuatro Milpas lunch.",
            source: "https://en.wikipedia.org/wiki/Chicano_Park",
          },
          {
            title: "Marine Street Beach",
            detail:
              "A quieter La Jolla beach without the cove crowds — a calm spot to walk if the group wants more coast and less parking stress.",
            source: "https://en.wikipedia.org/wiki/La_Jolla",
          },
        ],
        foodCulture: [
          {
            title: "Las Cuatro Milpas, Barrio Logan",
            detail:
              "A decades-old taqueria where $6-11 feeds a person well — the cheap group lunch, deep in the city's Mexican-American heart.",
            source: "https://en.wikipedia.org/wiki/Barrio_Logan,_San_Diego",
          },
          {
            title: "San Diego taco shops",
            detail:
              "The Taco Stand in La Jolla, Hodad's in Ocean Beach and Tacos El Gordo in Chula Vista all land around $10-15pp if the group wants another option.",
            source: "https://en.wikipedia.org/wiki/San_Diego",
          },
        ],
      },
    },
    {
      id: "day-3-la",
      dayNumber: 3,
      date: "2026-12-29",
      weekday: "Tuesday",
      title: "The Pacific Coast Highway north to Los Angeles & Griffith",
      overnight: "Los Angeles",
      summary:
        "Early check-out ~8am and drive the scenic Pacific Coast Highway (Highway 1) from San Diego to Los Angeles in the morning light — Del Mar, Encinitas, Carlsbad, San Clemente and especially Laguna Beach. ~100-110 mi, 3.5-4.5 hr with stops. Griffith Observatory is open Tuesday from noon: exhibits, the Hollywood Sign and sunset from the terraces.",
      legs: [
        {
          id: "leg-3",
          from: "San Diego",
          to: "Los Angeles (via PCH / Highway 1)",
          miles: 105,
          driveTime: "about 3.5-4.5 hr with coastal stops",
          driveTimeHoursLow: 3.5,
          driveTimeHoursHigh: 4.5,
          departTime: "8:00am",
          notes:
            "Take the coast (Highway 1 / PCH), NOT inland I-5, and drive it in the morning for the best light. About 100-110 mi with frequent coastal stops through Del Mar, Encinitas, Carlsbad, San Clemente and Laguna Beach. Arrive LA early-to-mid afternoon.",
        },
      ],
      stops: [
        {
          id: "stop-3-depart",
          placeId: "san-diego",
          name: "Early check-out",
          kind: "departure",
          time: "~8:00am",
          description:
            "Check out early and get onto the coast road in the morning, when the Pacific light is best along Highway 1.",
        },
        {
          id: "stop-3-pch",
          placeId: "pacific-coast-highway",
          name: "PCH coastal towns — Del Mar, Encinitas, Carlsbad, San Clemente",
          kind: "sightseeing",
          time: "Morning",
          description:
            "String the beach towns together as you head north: Del Mar, Encinitas, Carlsbad and San Clemente, with pull-offs and overlooks along the way.",
        },
        {
          id: "stop-3-laguna",
          placeId: "laguna-beach",
          name: "Laguna Beach",
          kind: "sightseeing",
          time: "Late morning",
          description:
            "The highlight of the PCH leg: coves, tide pools and bluff-top viewpoints at Heisler Park and Main Beach. Linger here before continuing to LA.",
        },
        {
          id: "stop-3-lunch",
          placeId: "laguna-beach",
          name: "Pier / waterfront lunch",
          kind: "meal",
          time: "Midday",
          description:
            "A casual pier or waterfront lunch along the coast, roughly $10-15pp, before the last stretch into Los Angeles.",
        },
        {
          id: "stop-3-griffith",
          placeId: "griffith-observatory",
          name: "Griffith Observatory + sunset",
          kind: "sightseeing",
          time: "Afternoon into sunset ~4:43pm",
          description:
            "The building opens at noon on Tuesday (until 10pm): exhibits, the Hollywood Sign from the west terrace and sunset from the terraces (~4:43pm). Planetarium is $12, optional. Free public telescopes 7-9:30pm on clear nights.",
        },
        {
          id: "stop-3-dinner",
          placeId: "los-angeles",
          name: "Los Feliz / Mission dinner",
          kind: "meal",
          time: "Evening",
          description:
            "A casual Los Feliz or Mission-neighborhood dinner, roughly $10-15pp, to close the day.",
        },
      ],
      notes: [
        "Night 3: Los Angeles. A Los Feliz / Hollywood base fits the Griffith stop.",
        "Drive the coast (PCH / Highway 1), not inland I-5, and do it in the morning for the light. Laguna Beach is the highlight of this leg.",
        "Griffith Observatory is open Tuesday from noon to 10pm (it is closed Mondays — which is why San Diego took Monday).",
        "Griffith parking: the top lot is $10/hr, card-only, and fills 60-90 min before sunset. Best value for 7 people is the DASH Observatory shuttle ($0.50) or the free Greek Theatre lot on non-event days.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/8/85/Laguna_Beach%2C_California.jpg",
        source:
          "andrew bishop / Wikimedia Commons / CC BY 2.0 · https://commons.wikimedia.org/wiki/File:Laguna_Beach,_California.jpg",
      },
      theme: {
        key: "pacific-turn",
        name: "The Pacific Coast Highway",
        mood: "morning light on cove water and sandstone",
      },
      experiences: {
        feeling:
          "This is the day the trip turns scenic: no freeway, just the Pacific on your left all morning, beach town after beach town, Laguna's coves at their best in the early light — then up into LA for the Hollywood Sign and sunset from Griffith.",
        viewpoints: [
          {
            title: "Laguna Beach coves & Heisler Park",
            detail:
              "The highlight of the coast leg: tide pools, bluff-top paths at Heisler Park and a string of coves below Main Beach — the place to actually stop and get out, not just drive past.",
            source: "https://en.wikipedia.org/wiki/Laguna_Beach,_California",
          },
          {
            title: "Griffith Observatory terraces at sunset",
            detail:
              "Arrive before the ~4:43pm sunset and stay for blue hour: the free terraces give you the Hollywood Sign on one side and the LA basin lighting up on the other.",
            source: "https://en.wikipedia.org/wiki/Griffith_Observatory",
          },
          {
            title: "The Pacific Coast Highway run",
            detail:
              "Del Mar, Encinitas, Carlsbad and San Clemente roll by one after another on Highway 1 — the drive itself is the attraction when the morning light is on the water.",
            source: "https://en.wikipedia.org/wiki/California_State_Route_1",
          },
        ],
        hiddenGems: [
          {
            title: "Free public telescopes at Griffith",
            detail:
              "On clear evenings, 7-9:30pm, the observatory's telescopes are free to look through (the line is cut at 9:30). An easy, uncrowded add-on after the sunset crowd thins.",
            source: "https://en.wikipedia.org/wiki/Griffith_Observatory",
          },
          {
            title: "Heisler Park tide pools, Laguna",
            detail:
              "The rocky shelves below Heisler Park hold anemones and crabs at low tide — a quiet, free counterpoint to the busier Main Beach.",
            source: "https://en.wikipedia.org/wiki/Laguna_Beach,_California",
          },
        ],
        foodCulture: [
          {
            title: "A pier / waterfront lunch on the coast",
            detail:
              "Break the drive with a casual coastal lunch around $10-15pp — the kind of unhurried, salt-air midday meal the PCH is made for.",
            source: "https://en.wikipedia.org/wiki/Laguna_Beach,_California",
          },
          {
            title: "Los Feliz taquerias and taco stands",
            detail:
              "Near Griffith, Los Feliz and Silver Lake hold cheap, excellent taco spots for a ~$10-15pp dinner after the sunset.",
            source: "https://en.wikipedia.org/wiki/Los_Feliz,_Los_Angeles",
          },
        ],
      },
    },
    {
      id: "day-4-la-to-sf",
      dayNumber: 4,
      date: "2026-12-30",
      weekday: "Wednesday",
      title: "LA morning sights, then the long drive to San Francisco",
      overnight: "San Francisco",
      summary:
        "A full LA morning and early afternoon of the sights the group chose — Lake Hollywood Park, Santa Monica Pier, Venice Beach, optional Getty Center — then depart LA 4-5pm and drive direct to San Francisco, arriving ~10-11pm. The late night is just check-in and sleep. The drive is a straight run north with no coastal detour.",
      legs: [
        {
          id: "leg-4",
          from: "Los Angeles",
          to: "San Francisco",
          miles: 385,
          driveTime: "about 5.5-6 hr (I-5 ~5.5, US-101 ~6)",
          driveTimeHoursLow: 5.5,
          driveTimeHoursHigh: 6,
          departTime: "4:00-5:00pm",
          notes:
            "Direct LA -> SF, no coast detour: about 385 mi and 5.5-6 hr (US-101 is ~6 hr, I-5 ~5.5 hr). Leaving at 4-5pm means arriving San Francisco around 10-11pm — this night is just check-in and sleep. The full SF day is tomorrow.",
        },
      ],
      stops: [
        {
          id: "stop-4-lake-hollywood",
          placeId: "lake-hollywood-park",
          name: "Lake Hollywood Park",
          kind: "sightseeing",
          time: "~8:00am",
          description:
            "Start with the free, close-up Hollywood Sign photo from the park lawn before the day gets busy.",
        },
        {
          id: "stop-4-santa-monica",
          placeId: "santa-monica-pier",
          name: "Santa Monica Pier",
          kind: "sightseeing",
          time: "~9:30am",
          description:
            "The 1909 pier and the Pacific end of Route 66 — Ferris wheel, arcade and ocean. Free to walk.",
        },
        {
          id: "stop-4-venice",
          placeId: "venice-beach",
          name: "Venice Beach boardwalk",
          kind: "sightseeing",
          time: "~11:00am",
          description:
            "The Ocean Front Walk just south of Santa Monica: murals, skate park and street theatre. Free.",
        },
        {
          id: "stop-4-getty",
          placeId: "getty-center",
          name: "The Getty Center (optional)",
          kind: "flex",
          time: "~12:30pm",
          description:
            "Optional: a hilltop art museum with gardens and basin-to-ocean views. Admission free, parking paid, a tram up from the lot.",
        },
        {
          id: "stop-4-lunch",
          placeId: "los-angeles",
          name: "Late lunch",
          kind: "meal",
          time: "~2:30pm",
          description:
            "A late lunch before the long drive, so the group isn't stopping for a full dinner on the road.",
        },
        {
          id: "stop-4-depart",
          placeId: "los-angeles",
          name: "Depart LA for San Francisco",
          kind: "departure",
          time: "4:00-5:00pm",
          description:
            "Leave LA by 4-5pm and drive direct to San Francisco with no coastal detour, arriving around 10-11pm.",
        },
        {
          id: "stop-4-arrive-sf",
          placeId: "san-francisco",
          name: "Arrive San Francisco — check in",
          kind: "checkin",
          time: "~10-11pm",
          description:
            "A late arrival: just check in and sleep. The full discover-the-city day and New Year's Eve come tomorrow.",
        },
      ],
      notes: [
        "Night 4: San Francisco (first of two SF nights). Arrival is late (~10-11pm) — acknowledge it and keep the night to check-in and sleep.",
        "These are the 'important' LA spots the group chose: Lake Hollywood, Santa Monica, Venice, and the Getty if there's time. Front-load them in the morning so the drive can start at 4-5pm.",
        "The drive is direct LA -> SF, about 385 mi and 5.5-6 hr, straight up the highway with no coastal detour.",
        "Keep valuables out of sight whenever the car is parked in the city.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Santa_Monica_pier%2C_dusk.jpg/1280px-Santa_Monica_pier%2C_dusk.jpg",
        source:
          "Boqiang Liao / Wikimedia Commons / CC BY-SA 2.0 · https://commons.wikimedia.org/wiki/File:Santa_Monica_pier,_dusk.jpg",
      },
      theme: {
        key: "city-of-angels",
        name: "City of Angels to the Bay",
        mood: "golden-hour LA giving way to a night drive north",
      },
      experiences: {
        feeling:
          "A morning to tick off the LA icons the group actually wanted — the sign, the pier, the boardwalk — then a long evening push north. The drive is just a drive; the payoff is waking up in San Francisco with a whole day ahead.",
        viewpoints: [
          {
            title: "Hollywood Sign from Lake Hollywood Park",
            detail:
              "One of the closest straight-on views of the sign, from a free grassy park — the easy, uncrowded version of the Hollywood photo.",
            source: "https://en.wikipedia.org/wiki/Hollywood_Sign",
          },
          {
            title: "Santa Monica Pier & the end of Route 66",
            detail:
              "The 1909 pier marks the Pacific end of Route 66 — Ferris wheel, arcade and ocean, best in the morning before the crowds.",
            source: "https://en.wikipedia.org/wiki/Santa_Monica_Pier",
          },
          {
            title: "The Getty Center views",
            detail:
              "A hilltop museum above the 405 with travertine pavilions, gardens and a sweep across the basin to the ocean. Free admission; you only pay to park.",
            source: "https://en.wikipedia.org/wiki/Getty_Center",
          },
        ],
        hiddenGems: [
          {
            title: "Venice Beach boardwalk",
            detail:
              "The Ocean Front Walk is pure LA street theatre — muscle beach, skate park, murals and vendors — a free, lively morning stroll.",
            source: "https://en.wikipedia.org/wiki/Venice,_Los_Angeles",
          },
          {
            title: "The Getty gardens",
            detail:
              "Robert Irwin's Central Garden is a living artwork in its own right — a quiet, free counterpoint to the galleries if the group takes the optional Getty stop.",
            source: "https://en.wikipedia.org/wiki/Getty_Center",
          },
        ],
        foodCulture: [
          {
            title: "A late LA lunch before the drive",
            detail:
              "Eat well around 2:30pm so the long evening drive north needs only fuel and snack stops, not a sit-down dinner.",
            source: "https://en.wikipedia.org/wiki/Los_Angeles",
          },
          {
            title: "Snacks for the road",
            detail:
              "It's a 5.5-6 hr push to San Francisco arriving late — pack drinks and snacks so nobody's hunting for food at 10pm.",
          },
        ],
      },
    },
    {
      id: "day-5-sf",
      dayNumber: 5,
      date: "2026-12-31",
      weekday: "Thursday",
      title: "A full San Francisco discover day, then New Year's Eve",
      overnight: "San Francisco",
      summary:
        "The centerpiece: a full day to explore and photograph all over San Francisco, roughly geographically ordered from the Marin Headlands through the icons and hidden gems, capped by a Mission dinner and the free midnight fireworks over the Embarcadero south of the Ferry Building. Second SF night.",
      legs: [],
      stops: [
        {
          id: "stop-5-battery-spencer",
          placeId: "battery-spencer",
          name: "Battery Spencer / Marin Headlands",
          kind: "sightseeing",
          time: "Morning",
          description:
            "The classic head-on Golden Gate Bridge and skyline shot in morning light, from the Marin side. The tiny lot fills early.",
        },
        {
          id: "stop-5-golden-gate",
          placeId: "golden-gate",
          name: "Golden Gate Bridge",
          kind: "sightseeing",
          time: "Morning",
          description:
            "The bridge itself — walk out onto it or shoot it from the overlooks. Pedestrians are allowed roughly 5am-9pm.",
        },
        {
          id: "stop-5-palace",
          placeId: "palace-of-fine-arts",
          name: "Palace of Fine Arts",
          kind: "sightseeing",
          time: "Late morning",
          description:
            "The lone survivor of the 1915 world's fair: a Roman-style rotunda and colonnade around a swan lagoon. Free to wander.",
        },
        {
          id: "stop-5-lands-end",
          placeId: "lands-end",
          name: "Lands End & Sutro Baths",
          kind: "activity",
          time: "Late morning",
          description:
            "A headland trail through cypress to the ruins of the Sutro Baths, with the open Pacific and the bridge behind you. Free.",
        },
        {
          id: "stop-5-tunnel-tops",
          placeId: "presidio-tunnel-tops",
          name: "Presidio Tunnel Tops",
          kind: "sightseeing",
          time: "Midday",
          description:
            "A free park deck over the Presidio tunnels with another bridge view — an easy stop between the coast and the city center.",
        },
        {
          id: "stop-5-alamo-square",
          placeId: "alamo-square",
          name: "Painted Ladies, Alamo Square",
          kind: "sightseeing",
          time: "Afternoon (golden hour)",
          description:
            "The row of Victorian houses with the downtown skyline behind them, from the park lawn — best at golden hour.",
        },
        {
          id: "stop-5-twin-peaks",
          placeId: "twin-peaks",
          name: "Twin Peaks",
          kind: "sightseeing",
          time: "Late afternoon",
          description:
            "The highest easy viewpoint in the city: a 360-degree panorama over the grid, the bay and both bridges. Check the fog first.",
        },
        {
          id: "stop-5-coit-chinatown",
          placeId: "coit-tower",
          name: "Coit Tower, Chinatown & North Beach",
          kind: "activity",
          time: "Evening",
          description:
            "Telegraph Hill and Coit Tower, then down into Chinatown (Good Mong Kok Bakery, $5-8pp, cash only) and the Italian cafes of North Beach.",
        },
        {
          id: "stop-5-wharf",
          placeId: "fishermans-wharf",
          name: "Ferry Building, Fisherman's Wharf & Pier 39",
          kind: "sightseeing",
          time: "Evening",
          description:
            "The Ferry Building and Embarcadero, then the Pier 39 sea lions (winter peak) and a Boudin sourdough chowder bowl (~$13pp).",
        },
        {
          id: "stop-5-lombard",
          placeId: "lombard-street",
          name: "Lombard Street",
          kind: "sightseeing",
          time: "Evening",
          description:
            "The famously crooked switchback block on Russian Hill — a quick, free walk between the waterfront stops.",
        },
        {
          id: "stop-5-dinner",
          placeId: "san-francisco",
          name: "Mission dinner",
          kind: "meal",
          time: "Early evening",
          description:
            "A warm Mission dinner before the crowds — La Taqueria or El Farolito, roughly $10-15pp.",
        },
        {
          id: "stop-5-nye",
          placeId: "ferry-building",
          name: "NYE midnight fireworks — Embarcadero south of the Ferry Building",
          kind: "flex",
          time: "Arrive by 11:30pm",
          description:
            "Free midnight fireworks over the Embarcadero SOUTH of the Ferry Building (Pier 14 / Rincon Park). Arrive by 11:30pm, use Muni or walk, and do NOT move the car. Do NOT go to Fisherman's Wharf / Pier 39 for the fireworks — Telegraph Hill blocks the view.",
        },
      ],
      notes: [
        "Night 5: San Francisco (second of two SF nights). The last hotel night before the January 1 checkout.",
        "A full discover-the-city day with no intercity driving — getting around is local. Cable car $9, Muni $2.85 (120-min transfers). Garages run $30-60/day; leave nothing visible in the rental and curb the wheels on hills.",
        "NYE fireworks are over the Embarcadero SOUTH of the Ferry Building (Pier 14 / Rincon Park), free. Arrive by 11:30pm, go by Muni or on foot, and do not move the car.",
        "Do NOT watch from Fisherman's Wharf or Pier 39 — Telegraph Hill blocks the view of the fireworks.",
        "Whether Muni runs free or extended late service on New Year's Eve is not verified for this year — check the SFMTA channels closer to the date rather than assuming.",
      ],
      heroImage: {
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Golden_Gate_Bridge_from_Battery_Spencer.jpg/1280px-Golden_Gate_Bridge_from_Battery_Spencer.jpg",
        source:
          "Wattewyl / Wikimedia Commons / CC BY 3.0 · https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_from_Battery_Spencer.jpg",
      },
      theme: {
        key: "city-midnight",
        name: "City & Midnight",
        mood: "city lights into New Year's gold and navy",
      },
      experiences: {
        feeling:
          "A whole day to finally stop driving and belong to one city — headlands to bridge to beach to hilltop, neighborhood to neighborhood, camera out the whole time — then the streets filling for midnight. This is what the trip was built around.",
        viewpoints: [
          {
            title: "Battery Spencer, Marin Headlands",
            detail:
              "The head-on, looking-down-the-deck Golden Gate shot with the skyline behind it — best in morning light. The lot is tiny, so go early.",
            source: "https://en.wikipedia.org/wiki/Marin_Headlands",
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
              "The highest easy viewpoint in the city: a 360-degree sweep over the street grid, the bay and both bridges. Best in late light; check the fog.",
            source: "https://en.wikipedia.org/wiki/Twin_Peaks_(San_Francisco)",
          },
          {
            title: "Coit Tower & Telegraph Hill",
            detail:
              "Climb the Filbert Street garden steps to the tower for a bay panorama that stitches the whole city together, with the murals inside worth a look.",
            source: "https://en.wikipedia.org/wiki/Coit_Tower",
          },
        ],
        hiddenGems: [
          {
            title: "16th Avenue Tiled Steps",
            detail:
              "A 163-step mosaic staircase climbing a Golden Gate Heights hillside — a free, photogenic detour few first-time visitors find.",
            source: "https://en.wikipedia.org/wiki/16th_Avenue_tiled_steps",
          },
          {
            title: "Wave Organ",
            detail:
              "A wave-activated acoustic sculpture on a jetty by the yacht harbor, built from old cemetery stone — a quiet, strange, free spot with a bridge view.",
            source: "https://en.wikipedia.org/wiki/Wave_Organ",
          },
          {
            title: "Balmy Alley & Seward Street Slides",
            detail:
              "Balmy Alley's dense Mission murals and the concrete Seward Street Slides (bring cardboard) are two free, offbeat stops that photograph far better than they sound.",
            source: "https://en.wikipedia.org/wiki/Balmy_Alley",
          },
        ],
        foodCulture: [
          {
            title: "Good Mong Kok Bakery, Chinatown",
            detail:
              "Cheap, excellent dim sum to go, $5-8pp, cash only — eaten standing up in the oldest Chinatown in North America.",
            source: "https://en.wikipedia.org/wiki/Chinatown,_San_Francisco",
          },
          {
            title: "Boudin chowder at Fisherman's Wharf",
            detail:
              "A sourdough bread bowl of clam chowder (~$13pp) by the Pier 39 sea lions, who are at their winter peak in the bay.",
            source: "https://en.wikipedia.org/wiki/Boudin_Bakery",
          },
          {
            title: "Mission burritos for NYE dinner",
            detail:
              "La Taqueria or El Farolito, $10-15pp, is the warm, cheap dinner to eat before heading to the waterfront for midnight.",
            source: "https://en.wikipedia.org/wiki/Mission_burrito",
          },
        ],
        nye: [
          {
            spot: "Embarcadero south of the Ferry Building (Pier 14 / Rincon Park)",
            detail:
              "The free midnight fireworks go off over the bay south of the Ferry Building. Arrive by 11:30pm, dress in warm layers, and get there by Muni or on foot — do not move the car.",
            crowdNote:
              "Big, festive crowds along the waterfront. Agree on a meeting point and keep phones charged in case the group splits up.",
            source: "https://en.wikipedia.org/wiki/Embarcadero_(San_Francisco)",
          },
          {
            spot: "Do NOT watch from Fisherman's Wharf / Pier 39",
            detail:
              "It's tempting as a daytime stop, but Telegraph Hill blocks the view of the fireworks from the wharf — the waterfront south of the Ferry Building is where to be at midnight.",
            crowdNote:
              "Going to the wrong side means missing the show entirely. Plan the midnight spot in advance.",
            source: "https://en.wikipedia.org/wiki/Telegraph_Hill,_San_Francisco",
          },
          {
            spot: "Mission dinner before the crowds",
            detail:
              "A warm, cheap Mission dinner (La Taqueria / El Farolito, $10-15pp) before heading to the waterfront keeps everyone fed and together ahead of the midnight crush.",
            crowdNote:
              "Popular spots fill fast on NYE — go early rather than at peak dinner time.",
            source: "https://en.wikipedia.org/wiki/Mission_District,_San_Francisco",
          },
          {
            spot: "Getting around and the car",
            detail:
              "Park the car once and leave it until January 1 — streets near the waterfront close and driving near downtown at midnight is painful. Cable car $9, Muni $2.85; whether Muni runs free or extended late service this New Year's Eve is not verified, so check SFMTA closer to the date.",
            crowdNote:
              "Transit or walking from the hotel beats fighting rideshare surges and road closures at midnight.",
            source: "https://www.sfmta.com/",
          },
        ],
      },
    },
    {
      id: "day-6-checkout",
      dayNumber: 6,
      date: "2027-01-01",
      weekday: "Friday",
      title: "A short San Francisco morning, then checkout",
      overnight: null,
      summary:
        "Everyone flies home from SFO, so January 1 is a short morning and checkout, not a full day. Keep it light: maybe one last free viewpoint, then return the rental car and head to the airport.",
      legs: [],
      stops: [
        {
          id: "stop-6-viewpoint",
          placeId: "golden-gate",
          name: "Optional last free viewpoint",
          kind: "flex",
          time: "Morning",
          description:
            "If anyone has a slow start, one last free outdoor stop — the Golden Gate Bridge or Golden Gate Park are open on January 1.",
        },
        {
          id: "stop-6-checkout",
          placeId: "san-francisco",
          name: "Check out, return rental, fly from SFO",
          kind: "departure",
          time: "Morning",
          description:
            "Check out, drop the rental car, and head to SFO for the flights home. Allow a buffer for the car return plus airport time; book individual flights to each person's home city.",
        },
      ],
      notes: [
        "Friday, January 1 is a short morning and checkout, not a sixth hotel night. Everyone flies home from SFO.",
        "January 1 closures: Alcatraz, SFMOMA, de Young, Exploratorium and Coit Tower are CLOSED. The Golden Gate Bridge, Golden Gate Park and the Cal Academy are OPEN — so a slow morning means a free outdoor viewpoint, not a museum.",
        "Return flights are booked individually (home cities differ). Leave enough time on Jan 1 for the rental drop-off and SFO.",
      ],
    },
  ],
};

// 7 travelers, placeholder people (names to be filled by the group).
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

// Costs: a cheap-vs-paid framing. Fees are per vehicle split 7 ways where noted.
// The cheap version of the paid highlights lands around $20pp; a fully paid
// version is far higher. Prices flagged unverified in the research stay noted.
export const budgetItems: BudgetItem[] = [
  {
    id: "budget-yuma-prison",
    label: "Yuma Territorial Prison (the one paid Yuma highlight)",
    category: "activity",
    priced: true,
    amount: 10,
    notes:
      "$10 per adult. The single paid highlight in Yuma; the free Gateway Park and dune overlooks cost nothing.",
  },
  {
    id: "budget-dunes-permit",
    label: "Imperial Sand Dunes (roadside stop is free)",
    category: "activity",
    priced: true,
    amount: 0,
    notes:
      "Stopping at Osborne Overlook and the pull-offs is free. Never buy the BLM off-road permit ($55-185) — it only covers driving onto the sand, which the group does not do.",
  },
  {
    id: "budget-cabrillo",
    label: "Cabrillo National Monument (cheap SD highlight)",
    category: "activity",
    priced: true,
    amount: 3,
    notes:
      "$20 per vehicle (valid 7 days) — about $3pp split 7 ways. Entry before 5pm; check the morning low-tide time for the tidepools.",
  },
  {
    id: "budget-sunny-jims",
    label: "Sunny Jim's Sea Cave (optional paid)",
    category: "activity",
    priced: true,
    amount: 13,
    notes:
      "$13 per adult at the door. Optional La Jolla add-on on the beach day — skip it on a tight budget.",
  },
  {
    id: "budget-griffith",
    label: "Griffith Observatory building",
    category: "activity",
    priced: true,
    amount: 0,
    notes:
      "Building admission free. Parking is paid and the planetarium ($12, optional) is separate. Best value for 7 is the DASH shuttle ($0.50) over the top lot.",
  },
  {
    id: "budget-planetarium",
    label: "Griffith planetarium (optional paid)",
    category: "activity",
    priced: true,
    amount: 12,
    notes:
      "$12 per person, optional, same-day on-site only.",
  },
  {
    id: "budget-getty",
    label: "The Getty Center (optional)",
    category: "activity",
    priced: true,
    amount: 0,
    notes:
      "Admission is free; only parking is paid. An optional LA-morning stop on Day 4.",
  },
  {
    id: "budget-sf-nye",
    label: "San Francisco NYE + transit (cheap version)",
    category: "activity",
    priced: true,
    amount: 3,
    notes:
      "The Embarcadero midnight fireworks are free; budget a few dollars for Muni ($2.85/ride) or a cable car ($9). This is the cheap way to do the finale.",
  },
  {
    id: "budget-alcatraz",
    label: "Alcatraz (paid splurge, if any)",
    category: "activity",
    priced: true,
    amount: 47.95,
    notes:
      "$47.95pp, and only open Dec 27-30 (CLOSED Jan 1). So it is only bookable as an evening add-on on Dec 29 or 30 if the group wants one splurge — it sells out, so book early.",
  },
  {
    id: "budget-uss-midway",
    label: "USS Midway Museum (optional San Diego paid)",
    category: "activity",
    priced: true,
    amount: 39,
    notes:
      "$39pp. An optional San Diego splurge if the group wants a big paid attraction there.",
  },
  {
    id: "budget-hotels",
    label: "Hotels",
    category: "lodging",
    priced: false,
    amount: null,
    notes:
      "Five nights, 2 rooms with 2 queen beds each (7 people split 4+3): San Diego 2, Los Angeles 1, San Francisco 2. Nothing booked. Indicative per-room rates (NOT Dec 2026 quotes — verify your dates): San Diego / Point Loma ~$105-155 (Best Western Yacht Harbor, Island Palms, Sea Harbor); LA / Los Feliz-Hollywood ~$120-155 (Hollywood Franklin, Hollywood Hotel, La Mirage Inn); SF / Embarcadero ~$90-130 base (Club Quarters Embarcadero, Harbor Court) — but NYE Dec 31 pushes SF well above base, book SF early.",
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
    notes:
      "City parking is the main variable: Griffith top lot $10/hr, San Diego Balboa $10-16/day, SF garages $30-60/day.",
  },
  {
    id: "budget-food",
    label: "Food",
    category: "food",
    priced: false,
    amount: null,
    notes:
      "Cheap group meals keep this low: Lutes Casino, Las Cuatro Milpas ($6-11pp), Good Mong Kok ($5-8pp), Mission burritos ($10-15pp).",
  },
  {
    id: "budget-flights",
    label: "Return flights home (from SFO, Jan 1)",
    category: "transport",
    priced: false,
    amount: null,
    notes:
      "The group flies home from San Francisco (SFO) on Jan 1. Book individually to each person's home city; fares not priced here. Allow time on Jan 1 morning to return the rental and get to SFO.",
  },
];

// Car rental / one-way drop-off. One-way draft: pick up in Arizona, drop in
// San Francisco. Nothing is priced yet; fields are manually editable. Dates
// follow the trip window (checkout Jan 1).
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
      "One-way rental draft: pick up in Phoenix, drop at San Francisco (SFO) on Jan 1 before the flights home. One-way drop fees and terms are not priced yet.",
  },
];

// Seasonal checks and warnings.
export const weatherCards: WeatherCard[] = [
  {
    id: "weather-i8-drive",
    location: "Day 1 I-8 drive (Phoenix -> San Diego)",
    date: "2026-12-27",
    guidance:
      "Recheck the forecast 24-48 hr before driving, especially the In-Ko-Pah mountain grade west of the Imperial Valley.",
    warnings: [
      "Fuel in Phoenix and again in Yuma; desert stretches between towns are long and services are sparse.",
      "The I-8 In-Ko-Pah grade near San Diego can see wind, fog or rare ice in winter.",
      "The Imperial Sand Dunes pull-offs are free; never drive the rental onto the sand and never buy the off-road permit.",
    ],
  },
  {
    id: "weather-sd-beach",
    location: "San Diego beach day",
    date: "2026-12-28",
    guidance:
      "Check the San Diego tide table that morning — the Cabrillo tidepools are only worth it near low tide.",
    warnings: [
      "Children's Pool is closed Dec 15-May 15; Torrey Pines Reserve trails are closed Sep 22-Mar 1 (beach below open).",
      "Gray-whale season runs late December to mid-March; watch from Cabrillo or Sunset Cliffs.",
    ],
  },
  {
    id: "weather-nye",
    location: "San Francisco New Year's Eve",
    date: "2026-12-31",
    guidance:
      "December nights on the bay are cold and damp — dress in warm layers and arrive at the Embarcadero by 11:30pm.",
    warnings: [
      "Watch the fireworks from the Embarcadero SOUTH of the Ferry Building, not Fisherman's Wharf / Pier 39 (Telegraph Hill blocks the view).",
      "Whether Muni runs free or extended late service this New Year's Eve is not verified; check SFMTA closer to the date.",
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
    label: "Snacks and food for the desert and LA->SF drives",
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
    id: "check-cash",
    label: "Cash (for cash-only spots: Lutes Casino, Good Mong Kok, Sunny Jim's)",
    category: "Winter road-trip gear",
    checked: false,
  },
  {
    id: "check-rain",
    label: "Rain jacket (coastal weather)",
    category: "Winter road-trip gear",
    checked: false,
  },
];

// Open decisions: what turns this into a bookable plan.
export const openDecisions: OpenDecision[] = [
  {
    id: "decision-drive-whole-route",
    question: "Confirm which of the seven travelers will share the driving.",
    detail:
      "The long legs are Day 1 (Phoenix -> San Diego) and Day 4 (LA -> San Francisco, 5.5-6 hr arriving late).",
    resolved: false,
  },
  {
    id: "decision-splurge",
    question: "Pick at most one paid splurge for the group, if any.",
    detail:
      "Options: Alcatraz ($47.95pp, Dec 29 or 30 evening only, closed Jan 1), USS Midway ($39pp), the Griffith planetarium ($12pp) or Sunny Jim's ($13pp). The cheap version of the paid highlights is about $20pp.",
    resolved: false,
  },
  {
    id: "decision-return-leg",
    question:
      "Decide whether January 1 means flying home, driving back or continuing elsewhere.",
    resolved: false,
  },
];

// Sample gallery state. Real Wikimedia Commons imagery where wired; placeholders
// (url: null) elsewhere so the gallery and public Moments recap have per-day /
// per-place content in mock mode. dayId values match the new day ids. Real
// uploads replace this once Supabase Storage is configured.
export const photos: Photo[] = [
  {
    id: "photo-imperial-dunes",
    url: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Imperial_Sand_Dunes_in_California_%2830525834501%29.jpg",
    caption: "Imperial Sand Dunes along I-8",
    dayId: "day-1-sandiego",
    placeId: "imperial-dunes",
    source:
      "mypubliclands (BLM) / Wikimedia Commons / Public domain \u00b7 https://commons.wikimedia.org/wiki/File:Imperial_Sand_Dunes_in_California_(30525834501).jpg",
  },
  {
    id: "photo-yuma-prison",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Yuma-Yuma_Territorial_Prison-1875-5.jpg/1280px-Yuma-Yuma_Territorial_Prison-1875-5.jpg",
    caption: "Yuma Territorial Prison State Historic Park",
    dayId: "day-1-sandiego",
    placeId: "yuma-prison",
    source:
      "Marine 69-71 / Wikimedia Commons / CC BY-SA 4.0 \u00b7 https://commons.wikimedia.org/wiki/File:Yuma-Yuma_Territorial_Prison-1875-5.jpg",
  },
  {
    id: "photo-sunset-cliffs",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Sunset_Cliffs_San_Diego_2013.jpg/1280px-Sunset_Cliffs_San_Diego_2013.jpg",
    caption: "Sunset Cliffs Natural Park, Point Loma",
    dayId: "day-1-sandiego",
    placeId: "sunset-cliffs",
    source:
      "Tuxyso / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Sunset_Cliffs_San_Diego_2013.jpg",
  },
  {
    id: "photo-la-jolla",
    url: "https://upload.wikimedia.org/wikipedia/commons/9/91/La_Jolla_Cove.jpg",
    caption: "La Jolla Cove, San Diego",
    dayId: "day-2-sandiego",
    placeId: "la-jolla-cove",
    source:
      "Kosigrim / Wikimedia Commons / Public domain · https://commons.wikimedia.org/wiki/File:La_Jolla_Cove.jpg",
  },
  {
    id: "photo-balboa",
    url: null,
    caption: "Balboa Park grounds, San Diego",
    dayId: "day-2-sandiego",
    placeId: "balboa-park",
  },
  {
    id: "photo-laguna",
    url: "https://upload.wikimedia.org/wikipedia/commons/8/85/Laguna_Beach%2C_California.jpg",
    caption: "Laguna Beach on the Pacific Coast Highway",
    dayId: "day-3-la",
    placeId: "laguna-beach",
    source:
      "andrew bishop / Wikimedia Commons / CC BY 2.0 · https://commons.wikimedia.org/wiki/File:Laguna_Beach,_California.jpg",
  },
  {
    id: "photo-griffith",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Griffith_Observatory_-_Dusk.jpg/1280px-Griffith_Observatory_-_Dusk.jpg",
    caption: "Griffith Observatory at dusk",
    dayId: "day-3-la",
    placeId: "griffith-observatory",
    source:
      "Jeremye77 / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Griffith_Observatory_-_Dusk.jpg",
  },
  {
    id: "photo-santa-monica",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Santa_Monica_pier%2C_dusk.jpg/1280px-Santa_Monica_pier%2C_dusk.jpg",
    caption: "Santa Monica Pier at dusk, the Pacific end of Route 66",
    dayId: "day-4-la-to-sf",
    placeId: "santa-monica-pier",
    source:
      "Boqiang Liao / Wikimedia Commons / CC BY-SA 2.0 · https://commons.wikimedia.org/wiki/File:Santa_Monica_pier,_dusk.jpg",
  },
  {
    id: "photo-venice-beach",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Venice_Beach_Boardwalk_Los_Angeles_2019.jpg/1280px-Venice_Beach_Boardwalk_Los_Angeles_2019.jpg",
    caption: "Venice Beach boardwalk, Los Angeles",
    dayId: "day-4-la-to-sf",
    placeId: "venice-beach",
    source:
      "Steven Lek / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Venice_Beach_Boardwalk_Los_Angeles_2019.jpg",
  },
  {
    id: "photo-getty",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/View_of_Los_Angeles%2C_Getty_Center%2C_Los_Angeles%2C_California_%283125794604%29.jpg/1280px-View_of_Los_Angeles%2C_Getty_Center%2C_Los_Angeles%2C_California_%283125794604%29.jpg",
    caption: "Los Angeles from the Getty Center",
    dayId: "day-4-la-to-sf",
    placeId: "getty-center",
    source:
      "Ken Lund / Wikimedia Commons / CC BY-SA 2.0 · https://commons.wikimedia.org/wiki/File:View_of_Los_Angeles,_Getty_Center,_Los_Angeles,_California_(3125794604).jpg",
  },
  {
    id: "photo-sf-battery-spencer",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Golden_Gate_Bridge_from_Battery_Spencer.jpg/1280px-Golden_Gate_Bridge_from_Battery_Spencer.jpg",
    caption: "Golden Gate Bridge from Battery Spencer",
    dayId: "day-5-sf",
    placeId: "battery-spencer",
    source:
      "Wattewyl / Wikimedia Commons / CC BY 3.0 · https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_from_Battery_Spencer.jpg",
  },
  {
    id: "photo-sf-lands-end",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Sutro_Baths_ruins.jpg/1280px-Sutro_Baths_ruins.jpg",
    caption: "Sutro Baths ruins at Lands End, San Francisco",
    dayId: "day-5-sf",
    placeId: "lands-end",
    source:
      "Cullen328 / Wikimedia Commons / CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Sutro_Baths_ruins.jpg",
  },
  {
    id: "photo-sf-palace",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Palace_of_Fine_Arts_San_Francisco_January_2014_003.jpg/1280px-Palace_of_Fine_Arts_San_Francisco_January_2014_003.jpg",
    caption: "Palace of Fine Arts, San Francisco",
    dayId: "day-5-sf",
    placeId: "palace-of-fine-arts",
    source:
      "King of Hearts / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Palace_of_Fine_Arts_San_Francisco_January_2014_003.jpg",
  },
  {
    id: "photo-sf-painted-ladies",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/San_Francisco_%28CA%2C_USA%29%2C_Painted_Ladies_--_2022_--_3055.jpg/1280px-San_Francisco_%28CA%2C_USA%29%2C_Painted_Ladies_--_2022_--_3055.jpg",
    caption: "The Painted Ladies and skyline from Alamo Square",
    dayId: "day-5-sf",
    placeId: "alamo-square",
    source:
      "Dietmar Rabich / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:San_Francisco_(CA,_USA),_Painted_Ladies_--_2022_--_3055.jpg",
  },
  {
    id: "photo-sf-skyline",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/San_Francisco_Skyline_%E2%80%94_Twin_Peaks_%286959153448%29.jpg/1280px-San_Francisco_Skyline_%E2%80%94_Twin_Peaks_%286959153448%29.jpg",
    caption: "San Francisco skyline at dusk from Twin Peaks",
    dayId: "day-5-sf",
    placeId: "twin-peaks",
    source:
      "Tony Webster / Wikimedia Commons / CC BY 2.0 · https://commons.wikimedia.org/wiki/File:San_Francisco_Skyline_%E2%80%94_Twin_Peaks_(6959153448).jpg",
  },
  {
    id: "photo-sf-chinatown",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Dragon_Gate%2C_Chinatown%2C_SF_3_%28cropped%29.JPG/1280px-Dragon_Gate%2C_Chinatown%2C_SF_3_%28cropped%29.JPG",
    caption: "Dragon Gate, the entrance to Chinatown, San Francisco",
    dayId: "day-5-sf",
    placeId: "chinatown",
    source:
      "BrokenSphere / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Dragon_Gate,_Chinatown,_SF_3_(cropped).JPG",
  },
  {
    id: "photo-sf-coit",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Coit_Tower%2C_San_Francisco.jpg/1280px-Coit_Tower%2C_San_Francisco.jpg",
    caption: "Coit Tower on Telegraph Hill, San Francisco",
    dayId: "day-5-sf",
    placeId: "coit-tower",
    source:
      "Supercarwaar / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Coit_Tower,_San_Francisco.jpg",
  },
  {
    id: "photo-sf-pier39",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Pier_39%2C_San_Francisco.jpg/1280px-Pier_39%2C_San_Francisco.jpg",
    caption: "Pier 39 and Fisherman's Wharf, San Francisco",
    dayId: "day-5-sf",
    placeId: "fishermans-wharf",
    source:
      "Supercarwaar / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Pier_39,_San_Francisco.jpg",
  },
  {
    id: "photo-sf-lombard",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Lombard_Street%2C_San_Francisco.jpg/1280px-Lombard_Street%2C_San_Francisco.jpg",
    caption: "The crooked block of Lombard Street, San Francisco",
    dayId: "day-5-sf",
    placeId: "lombard-street",
    source:
      "Supercarwaar / Wikimedia Commons / CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Lombard_Street,_San_Francisco.jpg",
  },
  {
    id: "photo-sf-tiled-steps",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/16th_Avenue_Tiled_Steps.jpg/1280px-16th_Avenue_Tiled_Steps.jpg",
    caption: "16th Avenue Tiled Steps, San Francisco",
    dayId: "day-5-sf",
    placeId: "tiled-steps",
    source:
      "DestinationFearFan / Wikimedia Commons / CC BY 4.0 · https://commons.wikimedia.org/wiki/File:16th_Avenue_Tiled_Steps.jpg",
  },
];
