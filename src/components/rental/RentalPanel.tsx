"use client";

import { useCallback, useEffect, useState } from "react";
import { get, subscribe, upsert } from "@/lib/data/repository";
import { useEditor } from "@/hooks/use-editor";
import { Card } from "@/components/ui/Card";
import { EditableField } from "@/components/ui/EditableField";
import { DRIVE_ICON } from "@/lib/itinerary/stop-icons";
import type { RentalAgreement } from "@/lib/types";

/**
 * Car-rental / one-way drop-off panel. Manual fields (company, pickup/drop
 * locations + dates, base rate, one-way drop fee, notes) are inline-editable
 * when the editor is unlocked, persisted via the repository (mock store in
 * preview). Reads the seeded rental and stays in sync via subscribe.
 */
export function RentalPanel({ seed }: { seed: RentalAgreement }) {
  const { canEdit } = useEditor();
  const [rental, setRental] = useState<RentalAgreement>(seed);

  const refresh = useCallback(() => {
    void get("rentals", seed.id).then((next) => {
      if (next) setRental(next);
    });
  }, [seed.id]);

  useEffect(() => {
    refresh();
    const unsubscribe = subscribe("rentals", refresh);
    return unsubscribe;
  }, [refresh]);

  const save = useCallback(
    async (patch: Partial<RentalAgreement>) => {
      const next = { ...rental, ...patch };
      await upsert("rentals", next);
      setRental(next);
    },
    [rental],
  );

  const saveMoney = useCallback(
    (key: "baseRate" | "oneWayDropFee") => (raw: string) => {
      const cleaned = raw.replace(/[^0-9.]/g, "");
      const value = cleaned === "" ? null : Number(cleaned);
      return save({ [key]: Number.isNaN(value as number) ? null : value });
    },
    [save],
  );

  function money(value: number | null): string {
    return value === null ? "" : `$${value.toLocaleString()}`;
  }

  return (
    <Card className="flex flex-col gap-5">
      {/* Visual pickup -> dropoff summary; details stay editable in the expander. */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ember-500/15 text-clay-700">
            <Glyph path={DRIVE_ICON} />
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-semibold text-ink-900">
              {rental.pickupLocation || "Pickup TBD"}
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-muted"
              aria-hidden
            >
              <path d="M4 12h12M12 8l4 4-4 4" />
            </svg>
            <span className="font-semibold text-ink-900">
              {rental.dropoffLocation || "Drop-off TBD"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {rental.company ? (
            <IconChip path={ICONS.car}>{rental.company}</IconChip>
          ) : null}
          <IconChip path={ICONS.calendar}>
            Pickup {rental.pickupDate || "TBD"}
          </IconChip>
          <IconChip path={ICONS.calendar}>
            Drop-off {rental.dropoffDate || "TBD"}
          </IconChip>
        </div>
      </div>

      <details className="group rounded-xl border border-[color:var(--border)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5">
          <span className="text-sm font-semibold text-ink-900">
            Rental details
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90"
            aria-hidden
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </summary>
        <div className="flex flex-col gap-5 px-3 pb-4">
      <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        <Field label="Rental company">
          <EditableField
            value={rental.company}
            canEdit={canEdit}
            placeholder="Not chosen yet"
            onSave={(v) => save({ company: v })}
          />
        </Field>
        <Field label="One-way drop fee">
          <EditableField
            value={money(rental.oneWayDropFee)}
            canEdit={canEdit}
            placeholder="Not priced yet"
            onSave={saveMoney("oneWayDropFee")}
          />
        </Field>
        <Field label="Pickup location">
          <EditableField
            value={rental.pickupLocation}
            canEdit={canEdit}
            placeholder="Add a pickup point"
            onSave={(v) => save({ pickupLocation: v })}
          />
        </Field>
        <Field label="Drop-off location">
          <EditableField
            value={rental.dropoffLocation}
            canEdit={canEdit}
            placeholder="Add a drop-off point"
            onSave={(v) => save({ dropoffLocation: v })}
          />
        </Field>
        <Field label="Pickup date">
          <EditableField
            value={rental.pickupDate}
            canEdit={canEdit}
            placeholder="YYYY-MM-DD"
            onSave={(v) => save({ pickupDate: v })}
          />
        </Field>
        <Field label="Drop-off date">
          <EditableField
            value={rental.dropoffDate}
            canEdit={canEdit}
            placeholder="YYYY-MM-DD"
            onSave={(v) => save({ dropoffDate: v })}
          />
        </Field>
        <Field label="Base rate">
          <EditableField
            value={money(rental.baseRate)}
            canEdit={canEdit}
            placeholder="Not priced yet"
            onSave={saveMoney("baseRate")}
          />
        </Field>
      </div>

      <Field label="Notes">
        <EditableField
          value={rental.notes ?? ""}
          canEdit={canEdit}
          multiline
          placeholder="Add rental terms, confirmation numbers, etc."
          onSave={(v) => save({ notes: v })}
          displayClassName="block text-sm text-muted"
        />
      </Field>
        </div>
      </details>
    </Card>
  );
}

const ICONS = {
  car: DRIVE_ICON,
  calendar:
    "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
};

/** A compact icon + value chip. */
function IconChip({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-ember-500/10 px-2.5 py-1 text-xs font-medium text-clay-700">
      <Glyph path={path} />
      {children}
    </span>
  );
}

function Glyph({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide text-muted">{label}</span>
      <div className="text-ink-900">{children}</div>
    </div>
  );
}
