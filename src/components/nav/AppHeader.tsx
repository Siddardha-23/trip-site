import { EditorUnlock } from "@/components/nav/EditorUnlock";
import { OfflineChip } from "@/components/pwa/OfflineChip";
import { trip } from "@/lib/seed/trip-seed";

/** Top header with trip title (mobile) and the editor-unlock control. */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[color:var(--border)] bg-surface/95 px-5 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] backdrop-blur">
      <div className="flex flex-col md:hidden">
        <span className="font-display text-sm font-extrabold leading-tight text-ink-900">
          {trip.title}
        </span>
        <span className="text-xs text-muted">{trip.subtitle}</span>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <OfflineChip />
        <EditorUnlock />
      </div>
    </header>
  );
}
