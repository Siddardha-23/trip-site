// Domain model for the trip-planning app.
// All IDs are stable string slugs; all dates are ISO date strings (YYYY-MM-DD).

export type ISODate = string; // e.g. "2025-12-27"

/** A single multi-day trip. */
export interface Trip {
  id: string;
  title: string;
  subtitle: string;
  startDate: ISODate;
  endDate: ISODate; // last hotel night's date
  checkoutDate: ISODate; // departure day (not a hotel night)
  nights: number;
  travelerCount: number;
  roomSetup: string;
  /** Total intercity distance across all legs, in miles. */
  totalIntercityMiles: number;
  /** Total driving time across all legs, in hours (before traffic/stops). */
  totalDrivingHours: number;
  pace: string;
  bookingStatus: string;
  overnightSummary: string;
  days: Day[];
}

/** A single experiential suggestion (viewpoint, hidden gem or food-culture note). */
export interface ExperienceItem {
  title: string;
  detail: string;
  /** Links the item to a Place so it gets Directions buttons. */
  placeId?: string;
  /** Real source URL backing any asserted fact (NPS / official tourism / Wikipedia). */
  source?: string;
}

/** A New Year's Eve viewing/celebration suggestion. */
export interface NyeGuidance {
  spot: string;
  detail: string;
  crowdNote?: string;
  /** Real source URL backing any asserted fact. */
  source?: string;
}

/**
 * Soulful, experiential suggestions layered on top of a day's planning facts.
 * These are suggestions and sentiment, kept separate from the exact planning
 * figures (notes/legs). Do not move factual figures in here.
 */
export interface DayExperiences {
  /** A short "why this matters" / feeling line for the destination. */
  feeling: string;
  viewpoints: ExperienceItem[];
  hiddenGems: ExperienceItem[];
  foodCulture: ExperienceItem[];
  /** New Year's Eve guidance (the full San Francisco / New Year's Eve day only). */
  nye?: NyeGuidance[];
}

/**
 * A per-day visual/emotional theme. `key` is a stable slug the UI theme-token
 * map keys off; it does not carry planning figures. Stored only in the TS seed
 * (there is no DB column for it), so it is optional/additive.
 */
export interface DayTheme {
  /** Stable slug, e.g. "canyon-to-coast". */
  key: string;
  /** Display theme name, e.g. "Desert to the Coast". */
  name: string;
  /** Short emotional/visual descriptor, e.g. "desert tan shifting to Pacific blue". */
  mood: string;
}

/** One day of the itinerary. */
export interface Day {
  id: string;
  dayNumber: number;
  date: ISODate;
  weekday: string;
  title: string;
  /** Where the night is spent (null for the checkout day). */
  overnight: string | null;
  summary: string;
  /** Driving legs that occur on this day. PLANNING FACTS — exact figures. */
  legs: RouteLeg[];
  /** Points of interest / activities for the day, in order. */
  stops: Stop[];
  /** PLANNING FACTS — warnings and exact logistics. */
  notes: string[];
  /** EXPERIENTIAL SUGGESTIONS — soulful, non-factual-figure content; optional. */
  experiences?: DayExperiences;
  /** Per-day visual/emotional theme for the UI; optional/additive. */
  theme?: DayTheme;
  /** Sunset, 24h local Pacific time "HH:MM" — drives the sunset countdown. */
  sunset?: string;
  /** Person ids driving today, in leg order. */
  driverIds?: string[];
  /** Tonight's lodging (area until booked). Never store door codes here — tables are publicly readable. */
  lodging?: DayLodging;
  /** Transit how-to cards that apply to this day. */
  transitGuideIds?: string[];
  /** Fallback plan when the main plan is blocked (e.g. Highway 1 closed). */
  planB?: { title: string; trigger: string; steps: string[] };
  /**
   * Optional hero image for the day. An absolute http(s) URL (freely-licensed
   * Wikimedia Commons imagery) rendered behind the themed gradient scrim; the
   * theme gradient still overlays it so the mood and text legibility hold. When
   * unset, the hero falls back to the pure theme gradient.
   */
  heroImage?: DayHeroImage;
}

/** Where the group sleeps tonight. */
export interface DayLodging {
  area: string;
  /** Hotel name once booked. */
  name?: string;
  address?: string;
  /** e.g. "4:00pm". */
  checkIn?: string;
  /** e.g. "11:00am". */
  checkOut?: string;
  /** Who paid for the stay (person id). The amount lives in Expenses. */
  paidById?: string;
  notes?: string;
}

/** A licensed hero image wired to a Day. */
export interface DayHeroImage {
  /** Absolute http(s) URL (Wikimedia Commons thumbnail). */
  url: string;
  /** Attribution / license note and Commons file page. */
  source: string;
}

/** A driving leg between two places. */
export interface RouteLeg {
  id: string;
  from: string;
  to: string;
  miles: number;
  /** Human-readable drive-time range, e.g. "about 4.5-5 hr". */
  driveTime: string;
  /** Lower / upper bound in hours, for aggregation. */
  driveTimeHoursLow: number;
  driveTimeHoursHigh: number;
  /** Optional earliest/target departure time, e.g. "5:30am". */
  departTime?: string;
  notes?: string;
}

export type StopKind =
  | "meal"
  | "sightseeing"
  | "activity"
  | "checkin"
  | "departure"
  | "parking"
  | "flex";

/** A scheduled point or activity within a day. */
export interface Stop {
  id: string;
  placeId?: string; // links to a Place when there is a geocoded location
  name: string;
  kind: StopKind;
  /** Approximate time or window, e.g. "7:45-9:15am" or "Around midday". */
  time?: string;
  /** Machine start time, 24h local Pacific "HH:MM" — used by the Today view. */
  at?: string;
  /** Rough minutes spent here. */
  durationMin?: number;
  description?: string;
  /** Short price chip, e.g. "$20/car" or "Free". */
  cost?: string;
  /** How to get here from the previous stop; defaults to the place's mode. */
  mode?: TravelMode;
  /** A transit how-to card for getting here. */
  transitGuideId?: string;
  /** True when a time/price/closure is not yet confirmed for these dates. */
  verify?: boolean;
  /** Source URL backing any price/hour/closure. */
  source?: string;
}

/** How to travel to a place. Maps onto Google/Apple Maps travel modes. */
export type TravelMode = "driving" | "walking" | "transit";

/** A geocoded place of interest. */
export interface Place {
  id: string;
  name: string;
  city?: string;
  /** Coordinates when known; null until geocoded. */
  lat: number | null;
  lng: number | null;
  category: string;
  description?: string;
  /** Street address or precise landmark name — used for map deep links. */
  address?: string;
  /** Default way to get here. */
  mode?: TravelMode;
  /** Google Maps place id, when known. */
  googlePlaceId?: string;
}

/** A California spot used in an Indian film. */
export interface FilmySpot {
  id: string;
  film: string;
  language: string;
  year: number;
  /** What was shot here: song name or scene. */
  shot: string;
  placeId: string;
  dayId?: string;
  confidence: "verified" | "likely";
  /** Only reached on the day's Plan B route. */
  planBOnly?: boolean;
  /** One-line tip to recreate the frame. */
  recreate?: string;
  source: string;
}

/** A first-timer "how to ride it" card for a transit hop. */
export interface TransitGuide {
  id: string;
  title: string;
  city: string;
  /** When to use it, one line. */
  when: string;
  /** Fare chip, e.g. "$2.85 · 120 min transfers". */
  fare: string;
  /** Payment chip, e.g. "Tap your own card or phone". */
  payWith: string;
  steps: string[];
  gotchas?: string[];
  fromPlaceId?: string;
  toPlaceId?: string;
  mode: TravelMode;
  verify?: boolean;
  sources: string[];
}

export type BookingStatus = "todo" | "booked" | "skipped";

/**
 * Something the group must book. Tables are publicly readable, so this holds
 * WHERE the confirmation lives (e.g. "Harika's email"), never the code itself.
 */
export interface Booking {
  id: string;
  title: string;
  category: "hotel" | "tickets" | "rental" | "tour" | "parking" | "food" | "other";
  /** ISO date to book by. */
  bookBy: ISODate;
  status: BookingStatus;
  optional: boolean;
  dayId?: string;
  /** Rough cost chip, e.g. "$100–155 pp". */
  cost?: string;
  link?: string;
  ownerId?: string;
  /** Where the confirmation is kept. Never the code itself. */
  confirmationAt?: string;
  notes?: string;
  source?: string;
}

export type RsvpStatus = "yes" | "no" | "maybe" | "pending";

/** A person on the trip. */
export interface Person {
  id: string;
  name: string;
  isAdult: boolean;
  rsvp: RsvpStatus;
  canDrive: boolean;
  avatarColor?: string;
}

/**
 * How an expense is divided when it isn't split equally (Splitwise-style).
 * `parts` is keyed by person id:
 *  - exact:   dollars each person owes (sums to the amount)
 *  - shares:  relative shares, e.g. 2 for someone who had two meals
 *  - percent: percentages (sums to 100)
 */
export interface ExpenseSplit {
  mode: "exact" | "shares" | "percent";
  parts: Record<string, number>;
}

/** A shared expense split among participants. */
export interface Expense {
  id: string;
  description: string;
  /** Amount in USD. */
  amount: number;
  currency: string;
  date: ISODate;
  /** Person id who paid. */
  payerId: string;
  /** Person ids sharing the cost. */
  participantIds: string[];
  category: string;
  /** Unequal split; null/absent means equal shares between participantIds. */
  split?: ExpenseSplit | null;
}

/** A planned budget line item (may or may not be priced yet). */
export interface BudgetItem {
  id: string;
  label: string;
  category: string;
  /** True when a concrete figure is known. */
  priced: boolean;
  /** Amount in USD when priced; null otherwise. */
  amount: number | null;
  notes?: string;
}

/** A driver's turn in the rotation for a given leg/day. */
export interface DriverRotation {
  id: string;
  dayId: string;
  legId?: string;
  driverId: string;
  /** Rested/approved to drive this leg. */
  approved: boolean;
  notes?: string;
}

/** A packing / preparation checklist item. */
export interface ChecklistItem {
  id: string;
  label: string;
  category: string;
  checked: boolean;
  /** Person responsible, when assigned. */
  assigneeId?: string;
}

/** A stored document in the shared vault (reservations, passes, etc.). */
export interface VaultDocument {
  id: string;
  title: string;
  category: string;
  /** Storage path/URL (Supabase Storage); null for placeholders. */
  url: string | null;
  uploadedAt?: string; // ISO datetime
  notes?: string;
}

/** A weather / seasonal-check card for a location. */
export interface WeatherCard {
  id: string;
  location: string;
  date: ISODate;
  /** Guidance text (e.g. forecast/road-check reminder). */
  guidance: string;
  warnings: string[];
}

/** An outstanding decision that turns the draft into a bookable plan. */
export interface OpenDecision {
  id: string;
  question: string;
  detail?: string;
  resolved: boolean;
  resolution?: string;
}

/** A car-rental / one-way drop-off agreement. All fields are manually editable. */
export interface RentalAgreement {
  id: string;
  company: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: ISODate | "";
  dropoffDate: ISODate | "";
  /** Base rental rate in USD; null until known. */
  baseRate: number | null;
  /** One-way drop fee in USD; null until known. */
  oneWayDropFee: number | null;
  notes?: string;
}

/** A photo in the gallery / moments feed. */
export interface Photo {
  id: string;
  /** Storage URL (Supabase Storage); null for placeholders. */
  url: string | null;
  caption?: string;
  takenAt?: string; // ISO datetime
  dayId?: string;
  placeId?: string;
  uploadedById?: string;
  /**
   * Attribution / licensing note for any real imagery wired later
   * (Wikimedia Commons / Unsplash). Optional; placeholders leave it unset.
   */
  source?: string;
}
