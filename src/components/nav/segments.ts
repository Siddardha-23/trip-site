// The segmented navigation model shared by the mobile bottom tabs and the
// desktop sidebar. Each segment maps to a route under the (app) group.

export interface Segment {
  href: string;
  label: string;
  /** Short inline SVG path(s) rendered at 24x24 on a 0 0 24 24 viewBox. */
  icon: string;
}

export const SEGMENTS: Segment[] = [
  {
    href: "/",
    label: "Today",
    icon: "M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  },
  {
    href: "/itinerary",
    label: "Plan",
    icon: "M8 3v4M16 3v4M4 9h16M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z",
  },
  {
    href: "/map",
    label: "Map",
    icon: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14",
  },
  {
    href: "/money",
    label: "Money",
    icon: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  },
  {
    href: "/places",
    label: "Places",
    icon: "M9 11l2 2 4-4M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11Z",
  },
  {
    href: "/transit",
    label: "Getting around",
    icon: "M6 16V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v10M6 16h12M6 16l-2 4M18 16l2 4M6 11h12M9 13.5h.01M15 13.5h.01",
  },
  {
    href: "/bookings",
    label: "Bookings",
    icon: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V7ZM14 5v12",
  },
  {
    href: "/group",
    label: "Group",
    icon: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM22 19v-1a4 4 0 0 0-3-3.87M16 5.13A4 4 0 0 1 16 13",
  },
  {
    href: "/logistics",
    label: "Logistics",
    icon: "M1 3h15v13H1zM16 8h4l3 3v5h-7M5.5 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18.5 19a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  },
  {
    href: "/gallery",
    label: "Gallery",
    icon: "M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6M9 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  },
  {
    href: "/moments",
    label: "Moments",
    icon: "M20.8 5.6a5 5 0 0 0-7-.3l-.8.8-.8-.8a5 5 0 0 0-7 7l.8.8L12 21l6.9-7.9.8-.8a5 5 0 0 0 1.1-6.7Z",
  },
];

/**
 * Mobile bottom bar shows the four most-used destinations plus a More tab
 * (Instagram-style), so the bar never crowds on a phone. The desktop sidebar
 * still lists every segment. The "More" sheet holds the overflow below.
 */
export const PRIMARY_COUNT = 4;

/** First four segments: the bottom-bar primaries. */
export const PRIMARY_SEGMENTS: Segment[] = SEGMENTS.slice(0, PRIMARY_COUNT);

/** The rest: Places, Getting around, Bookings, Group, Logistics, Gallery, Moments — under More. */
export const MORE_SEGMENTS: Segment[] = SEGMENTS.slice(PRIMARY_COUNT);

/** Icon for the More tab (three dots). */
export const MORE_ICON =
  "M6 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM20 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z";
