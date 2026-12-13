"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Person, RsvpStatus } from "@/lib/types";

const RSVP_LABEL: Record<RsvpStatus, string> = {
  yes: "Going",
  maybe: "Maybe",
  no: "Not coming",
  pending: "No reply",
};

const RSVP_ORDER: RsvpStatus[] = ["pending", "yes", "maybe", "no"];

function rsvpTone(rsvp: RsvpStatus): "success" | "ember" | "sand" | "neutral" {
  switch (rsvp) {
    case "yes":
      return "success";
    case "maybe":
      return "ember";
    case "no":
      return "sand";
    default:
      return "neutral";
  }
}

interface PersonRowProps {
  person: Person;
  canEdit: boolean;
  onChange: (next: Person) => void | Promise<void>;
  onRemove: () => void;
}

/**
 * A single traveler row. In editor mode the RSVP badge cycles on click and a
 * "can drive" toggle plus remove control appear. Read-only otherwise.
 */
export function PersonRow({ person, canEdit, onChange, onRemove }: PersonRowProps) {
  function cycleRsvp() {
    const idx = RSVP_ORDER.indexOf(person.rsvp);
    const next = RSVP_ORDER[(idx + 1) % RSVP_ORDER.length];
    void onChange({ ...person, rsvp: next });
  }

  function toggleDrive() {
    void onChange({ ...person, canDrive: !person.canDrive });
  }

  return (
    <Card className="flex h-full flex-col items-center gap-3 p-4 text-center">
      <span
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-semibold text-white"
        style={{ backgroundColor: person.avatarColor ?? "#64748b" }}
        title={person.name}
        aria-hidden
      >
        {person.name.trim().charAt(0).toUpperCase() || "?"}
      </span>

      <span className="font-medium text-ink-900">{person.name}</span>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {canEdit ? (
          <button
            type="button"
            onClick={cycleRsvp}
            title="Click to change RSVP"
            className="cursor-pointer rounded-full"
          >
            <Badge tone={rsvpTone(person.rsvp)}>{RSVP_LABEL[person.rsvp]}</Badge>
          </button>
        ) : (
          <Badge tone={rsvpTone(person.rsvp)}>{RSVP_LABEL[person.rsvp]}</Badge>
        )}
        {person.canDrive ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ember-500/15 px-2.5 py-0.5 text-xs font-medium text-clay-700">
            <CarGlyph />
            Driver
          </span>
        ) : null}
      </div>

      {canEdit ? (
        <div className="mt-1 flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleDrive}
            aria-pressed={person.canDrive}
          >
            {person.canDrive ? "Driver ✓" : "Driver"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            aria-label={`Remove ${person.name}`}
            className="text-clay-700"
          >
            Remove
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

/** Stroke-only car icon (0 0 24 24 viewBox) for the driver chip. */
function CarGlyph() {
  return (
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
      <path d="M5 17a2 2 0 1 0 0 .01M19 17a2 2 0 1 0 0 .01M3 17h-.5v-4l2-5h11l3 4h2a1 1 0 0 1 1 1v4H21M7 17h10" />
    </svg>
  );
}
