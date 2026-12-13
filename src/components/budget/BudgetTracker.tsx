"use client";

import { useMemo, useState } from "react";
import { useEntityList } from "@/hooks/use-entity-list";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatTile } from "@/components/ui/StatTile";
import { IconChip } from "@/components/ui/IconChip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getCategoryIcon } from "@/lib/ui/category-icons";
import type { BudgetItem } from "@/lib/types";

// Wallet / bill glyph for the big known-total tile (same stroke style).
const WALLET_ICON =
  "M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2h2v6h-2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm13 4a1 1 0 1 0 0 2h5v-2h-5Z";
// Check-circle glyph for the priced count.
const PRICED_ICON = "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.5 14L7 12.5l1.4-1.4 2.1 2.1 4.6-4.6L16.5 10l-6 6Z";
// Open-circle / question glyph for the not-priced count.
const UNPRICED_ICON =
  "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a2.5 2.5 0 0 1 2 4c-.8.8-1.4 1.2-1.6 1.9-.1.3-.2.7-.2 1.1M12 17h.01";

function money(value: number): string {
  return `$${value.toLocaleString()}`;
}

type Filter = "all" | "priced" | "unpriced";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "priced", label: "Priced" },
  { key: "unpriced", label: "Not priced" },
];

/**
 * Budget tracker mapped to the document's priced/not-priced list. Leads with a
 * big known-total number, renders each line item as a category card (icon chip
 * + priced/not-priced badge + a priced-share progress bar), and offers a
 * presentation-only segmented toggle to filter the display. The itinerary has
 * no whole-trip total yet, so unpriced items stay explicitly flagged rather
 * than guessed.
 */
export function BudgetTracker({ seed }: { seed: BudgetItem[] }) {
  const { items } = useEntityList("budgetItems", seed);
  const [filter, setFilter] = useState<Filter>("all");

  const { knownTotal, pricedCount, unpricedCount } = useMemo(() => {
    const priced = items.filter((i) => i.priced);
    const knownTotal = priced.reduce((sum, i) => sum + (i.amount ?? 0), 0);
    return {
      knownTotal,
      pricedCount: priced.length,
      unpricedCount: items.length - priced.length,
    };
  }, [items]);

  const visibleItems = useMemo(() => {
    if (filter === "priced") return items.filter((i) => i.priced);
    if (filter === "unpriced") return items.filter((i) => !i.priced);
    return items;
  }, [items, filter]);

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-3 gap-3">
        <div className="col-span-3 sm:col-span-1">
          <StatTile icon={WALLET_ICON} value={money(knownTotal)} label="Known so far" />
        </div>
        <StatTile icon={PRICED_ICON} value={pricedCount} label="Priced" delay={0.06} />
        <StatTile icon={UNPRICED_ICON} value={unpricedCount} label="Not priced" delay={0.12} />
      </dl>

      <p className="text-xs text-muted">
        There is no whole-trip total yet; not-priced lines are open costs from
        the planning document.
      </p>

      <div
        role="group"
        aria-label="Filter budget items"
        className="inline-flex self-start rounded-full bg-sand-100 p-1"
      >
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={`min-h-11 rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              filter === f.key
                ? "bg-surface text-ink-900 shadow-sm"
                : "text-muted hover:text-ink-800"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-2">
        {visibleItems.map((item) => {
          const icon = getCategoryIcon(item.category);
          return (
            <li key={item.id}>
              <Card className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-medium text-ink-900">{item.label}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <IconChip icon={icon.path}>{icon.label}</IconChip>
                      {item.priced ? (
                        <Badge tone="success">Priced</Badge>
                      ) : (
                        <Badge tone="ember">Not priced</Badge>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-right font-semibold text-ink-900">
                    {item.priced
                      ? item.amount === 0
                        ? "Free"
                        : money(item.amount ?? 0)
                      : "—"}
                  </span>
                </div>
                {item.priced && knownTotal > 0 ? (
                  <ProgressBar
                    value={item.amount ?? 0}
                    max={knownTotal}
                    label={
                      <span className="text-muted">
                        {Math.round(((item.amount ?? 0) / knownTotal) * 100)}% of known spend
                      </span>
                    }
                  />
                ) : null}
                {item.notes ? (
                  <p className="text-sm text-muted">{item.notes}</p>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
