// Per-day visual theme tokens. Each Day.theme.key maps to ONE token set here,
// so a day's palette/gradient/accent is defined once (not hardcoded per page).
// Plain data module — no "use client", no DOM — so server components can use it.
import type { CSSProperties } from "react";

/** The resolved token set for a single day's theme. */
export interface DayThemeTokens {
  /** CSS gradient string used as the hero background. */
  hero: string;
  /** Primary accent color (buttons, badges, rules). */
  accent: string;
  /** Secondary accent color for subtle tints. */
  accentSoft: string;
  /** Text tone to sit legibly on top of the hero gradient. */
  onHero: string;
}

/**
 * The inline CSS custom properties a day applies to its hero/accents. Returned
 * as a typed style object so a server component can spread it onto an element.
 */
export interface DayThemeVars extends CSSProperties {
  "--day-hero": string;
  "--day-accent": string;
  "--day-accent-soft": string;
  "--day-on-hero": string;
}

/** Safe default used when a day has no theme or an unknown key. */
const DEFAULT_THEME: DayThemeTokens = {
  hero: "linear-gradient(135deg, #c4531f 0%, #e05a63 45%, #ffc062 100%)",
  accent: "#c4531f",
  accentSoft: "#f0dcc1",
  onHero: "#fffaf3",
};

/**
 * The day themes, keyed by Day.theme.key. Colours carry route meaning: desert
 * ochre (Day 1), LA dusk (Day 2), studio/holiday lights (Day 3), Pacific teal
 * (Day 4), Big Sur kelp and cliff (Day 5), NYE navy and gold (Day 6), SF fog
 * grey (Day 7).
 */
const DAY_THEMES: Record<string, DayThemeTokens> = {
  "canyon-to-coast": {
    // Day 1: desert ochre shifting to Pacific blue.
    hero: "linear-gradient(135deg, #d8a95f 0%, #4a91a8 55%, #1f5f7a 100%)",
    accent: "#1f5f7a",
    accentSoft: "#cfe3ea",
    onHero: "#f4fbff",
  },
  "city-of-angels": {
    // Day 2: golden-hour dusk over the LA basin (Griffith sunset).
    hero: "linear-gradient(135deg, #ffb457 0%, #e0607a 50%, #6b3d8f 100%)",
    accent: "#9a3f7a",
    accentSoft: "#f3d6e2",
    onHero: "#fff5f8",
  },
  "studio-lights": {
    // Day 3: Universal after dark, castle lights and holiday red-gold.
    hero: "linear-gradient(135deg, #2a1f4d 0%, #7a2e4f 55%, #e0a43a 100%)",
    accent: "#7a2e4f",
    accentSoft: "#f1dbe2",
    onHero: "#fff8ef",
  },
  "pacific-turn": {
    // Day 4: coastal fog over teal water (Santa Barbara to Moonstone Beach).
    hero: "linear-gradient(135deg, #cdd9d6 0%, #4f9c99 55%, #1d5f63 100%)",
    accent: "#1d5f63",
    accentSoft: "#d2e6e4",
    onHero: "#f2fbfa",
  },
  "big-sur-cliffs": {
    // Day 5: Big Sur cliffs, kelp green and deep Pacific.
    hero: "linear-gradient(135deg, #b9a27a 0%, #4e7a5c 50%, #1c4552 100%)",
    accent: "#2f5d4a",
    accentSoft: "#d7e4da",
    onHero: "#f3faf5",
  },
  "city-midnight": {
    // Day 6: SF into New Year's Eve, navy and NYE gold.
    hero: "linear-gradient(135deg, #3a4a7a 0%, #1b2a4a 55%, #d9a441 100%)",
    accent: "#2f4a74",
    accentSoft: "#e4dcc2",
    onHero: "#f6f8ff",
  },
  "fog-farewell": {
    // Day 7: soft SF fog grey on checkout morning.
    hero: "linear-gradient(135deg, #e3e6e8 0%, #9aa5ad 55%, #56636d 100%)",
    accent: "#4a5761",
    accentSoft: "#e2e6e9",
    onHero: "#ffffff",
  },
};

/** Resolve the token set for a theme key, falling back to a safe default. */
export function getDayTheme(key: string | undefined): DayThemeTokens {
  if (!key) return DEFAULT_THEME;
  return DAY_THEMES[key] ?? DEFAULT_THEME;
}

/**
 * Build the inline CSS custom properties for a theme key. Spread the result
 * onto an element's `style` so `.day-hero` and `.day-accent` helpers (and any
 * `var(--day-*)` usage) resolve to this day's palette.
 */
export function dayThemeVars(key: string | undefined): DayThemeVars {
  const t = getDayTheme(key);
  return {
    "--day-hero": t.hero,
    "--day-accent": t.accent,
    "--day-accent-soft": t.accentSoft,
    "--day-on-hero": t.onHero,
  };
}
