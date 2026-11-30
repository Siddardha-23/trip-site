import type { ReactNode } from "react";

/**
 * A labelled progress track + fill using pure CSS width (no deps). The fill
 * opts into the .bar-fill class (globals.css) which animates its width in from
 * 0 when the user allows motion, and shows the final width statically under
 * prefers-reduced-motion.
 *
 * Plain presentational component — no app state, no "use client".
 */
export function ProgressBar({
  value,
  max,
  label,
  tone = "var(--color-ember-500)",
}: {
  value: number;
  max: number;
  label?: ReactNode;
  /** CSS color for the fill; defaults to the ember accent. */
  tone?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <div className="flex items-center justify-between text-xs font-medium text-ink-800">
          {label}
        </div>
      ) : null}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-sand-200"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="bar-fill h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: tone }}
        />
      </div>
    </div>
  );
}
