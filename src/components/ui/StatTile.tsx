import type { ReactNode } from "react";

/**
 * A compact icon + big value + uppercase label tile. Generalizes the per-tile
 * block from src/components/dashboard/StatTiles.tsx so any page can show a
 * visual-first stat. Opts into the existing .rise-in entrance (gated behind
 * prefers-reduced-motion in globals.css) via an inline animationDelay.
 *
 * Plain presentational component — no app state, no "use client".
 */
export function StatTile({
  icon,
  value,
  label,
  delay = 0,
}: {
  /** SVG path(s) on a 0 0 24 24 viewBox. */
  icon: string;
  value: ReactNode;
  label: string;
  delay?: number;
}) {
  return (
    <div
      className="rise-in flex flex-col items-center gap-1 rounded-2xl border border-[color:var(--border)] bg-surface p-3 text-center shadow-sm"
      style={{ animationDelay: `${delay}s` }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5 text-ember-500"
        aria-hidden
      >
        <path d={icon} />
      </svg>
      <div className="text-lg font-semibold leading-none text-ink-900">
        {value}
      </div>
      <div className="text-[10px] uppercase tracking-wide text-muted">
        {label}
      </div>
    </div>
  );
}
