import type { ReactNode } from "react";

/**
 * A compact rounded-full pill: stroke-only SVG glyph + short label. Mirrors the
 * RailChip + Glyph pattern in src/components/itinerary/SnakeTimeline.tsx, but
 * uses the warm theme tokens (not the per-day accent var) so it reads on any
 * page. Default tone is ember to match the theme.
 *
 * Plain presentational component — no app state, no "use client".
 */

type Tone = "accent" | "ember" | "neutral" | "success";

const TONE_CLASSES: Record<Tone, string> = {
  accent: "bg-ember-500/10 text-clay-700",
  ember: "bg-ember-500/10 text-ember-600",
  neutral: "bg-sand-200/60 text-ink-800",
  success: "bg-emerald-500/10 text-emerald-700",
};

export function IconChip({
  icon,
  children,
  tone = "ember",
}: {
  /** SVG path(s) on a 0 0 24 24 viewBox. */
  icon: string;
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
        aria-hidden
      >
        <path d={icon} />
      </svg>
      {children}
    </span>
  );
}
