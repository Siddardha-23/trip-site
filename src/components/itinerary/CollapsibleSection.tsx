import type { ReactNode } from "react";

/**
 * A prose section tucked behind a native <details> expander so the day page's
 * surface stays scannable (icons + short labels) while every fact — fees,
 * "unverified" flags, hidden gems, sources — remains one tap away. Native
 * <details>, no JS, so the day page stays a server component in the PPR shell.
 */
export function CollapsibleSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-2xl border border-[color:var(--border)] bg-surface shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
        <span className="flex flex-col">
          <span className="font-semibold text-ink-900">{title}</span>
          {subtitle ? (
            <span className="text-sm text-muted">{subtitle}</span>
          ) : null}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 shrink-0 text-[color:var(--day-accent)] transition-transform group-open:rotate-90"
          aria-hidden
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}
