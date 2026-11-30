// Visual-first icon vocabulary for budget/expense categories. Each category
// maps to a stroke-only SVG path on a 0 0 24 24 viewBox, matching the NavIcon /
// StatTiles / stop-icons stroke style (fill none, stroke currentColor, 1.75
// width, round caps). Plain data module — no "use client", no DOM — so server
// components can import it.

/** A single category icon: its path and a short human label. */
export interface CategoryIcon {
  /** SVG path(s) on a 0 0 24 24 viewBox. */
  path: string;
  /** Short label for the category. */
  label: string;
}

/** Stroke-only icon + label per known budget category. */
export const CATEGORY_ICONS: Record<string, CategoryIcon> = {
  // Bed / key — reuses the stop-icons check-in glyph.
  lodging: {
    path: "M3 18v-6a2 2 0 0 1 2-2h9a4 4 0 0 1 4 4v4M3 14h18M3 10V7M21 18v-2",
    label: "Lodging",
  },
  // Car / route — reuses DRIVE_ICON from stop-icons.
  transport: {
    path: "M5 17a2 2 0 1 0 0 .01M19 17a2 2 0 1 0 0 .01M3 17h-.5v-4l2-5h11l3 4h2a1 1 0 0 1 1 1v4H21M7 17h10",
    label: "Transport",
  },
  // Fork + knife — reuses the stop-icons meal glyph.
  food: {
    path: "M4 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M6 12v9M17 3c-1.5 0-2.5 2-2.5 5s1 4 2.5 4 2.5-1 2.5-4-1-5-2.5-5Zm0 13v5",
    label: "Food",
  },
  // Compass — reuses the stop-icons activity glyph.
  activity: {
    path: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.5 6.5-2 5-5 2 2-5 5-2Z",
    label: "Activity",
  },
};

/** Generic tag + dot icon for categories with no dedicated glyph. */
const GENERIC_ICON: CategoryIcon = {
  path: "M20.59 13.41 13.42 20.6a2 2 0 0 1-2.83 0L3 13V3h10l7.59 7.59a2 2 0 0 1 0 2.82ZM7.5 7.5a1 1 0 1 0 0 .01",
  label: "Other",
};

/**
 * Resolve the icon set for a category string. Lowercases the input and falls
 * back to a generic tag icon for unknown categories.
 */
export function getCategoryIcon(category: string): CategoryIcon {
  return CATEGORY_ICONS[category.toLowerCase()] ?? GENERIC_ICON;
}
