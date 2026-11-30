"use client";

import { useCallback, useMemo, useState } from "react";
import { remove, upsert } from "@/lib/data/repository";
import { useEditor } from "@/hooks/use-editor";
import { useEntityList } from "@/hooks/use-entity-list";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PersonRow } from "@/components/group/PersonRow";
import { AddPersonForm } from "@/components/group/AddPersonForm";
import type { Person } from "@/lib/types";

/** Hard cap from the brief: the roster supports 5 to 15 travelers. */
export const MAX_TRAVELERS = 15;

const PALETTE = [
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#84cc16",
  "#06b6d4",
  "#f43f5e",
  "#8b5cf6",
  "#10b981",
  "#d946ef",
];

/** Stroke-only glyphs (0 0 24 24 viewBox) for the headcount stat tiles. */
const HEAD_ICONS = {
  people:
    "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM22 19v-1a4 4 0 0 0-3-3.87M16 5.13A4 4 0 0 1 16 13",
  check: "M20 6 9 17l-5-5",
  question:
    "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
  cross: "M18 6 6 18M6 6l12 12",
  clock: "M12 7v5l3 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
};

/**
 * People / headcount manager. Lists the seeded travelers, lets an unlocked
 * editor add (up to 15) and remove people and set each person's RSVP. Reads and
 * stays in sync through the repository (Supabase realtime, or mock store).
 */
export function GroupManager({ seed }: { seed: Person[] }) {
  const { canEdit } = useEditor();
  const { items: people } = useEntityList("people", seed);
  const [adding, setAdding] = useState(false);

  const headcount = useMemo(() => {
    const going = people.filter((p) => p.rsvp === "yes").length;
    const maybe = people.filter((p) => p.rsvp === "maybe").length;
    const no = people.filter((p) => p.rsvp === "no").length;
    const pending = people.filter((p) => p.rsvp === "pending").length;
    return { total: people.length, going, maybe, no, pending };
  }, [people]);

  const atCap = people.length >= MAX_TRAVELERS;

  const addPerson = useCallback(
    async (name: string) => {
      if (people.length >= MAX_TRAVELERS) return;
      const used = new Set(people.map((p) => p.avatarColor));
      const color = PALETTE.find((c) => !used.has(c)) ?? PALETTE[0];
      const person: Person = {
        id: `person-${Date.now()}`,
        name,
        isAdult: true,
        rsvp: "pending",
        canDrive: false,
        avatarColor: color,
      };
      await upsert("people", person);
      setAdding(false);
    },
    [people],
  );

  const updatePerson = useCallback(async (next: Person) => {
    await upsert("people", next);
  }, []);

  const removePerson = useCallback(async (id: string) => {
    await remove("people", id);
  }, []);

  const tiles = useMemo(
    () => [
      { icon: HEAD_ICONS.people, value: headcount.total, label: "Travelers" },
      { icon: HEAD_ICONS.check, value: headcount.going, label: "Going" },
      { icon: HEAD_ICONS.question, value: headcount.maybe, label: "Maybe" },
      { icon: HEAD_ICONS.cross, value: headcount.no, label: "Not coming" },
      { icon: HEAD_ICONS.clock, value: headcount.pending, label: "No reply" },
    ],
    [headcount],
  );

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tiles.map((t, i) => (
          <div
            key={t.label}
            className="rise-in flex flex-col items-center gap-1 rounded-2xl border border-[color:var(--border)] bg-surface p-3 text-center shadow-sm"
            style={{ animationDelay: `${i * 0.06}s` }}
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
              <path d={t.icon} />
            </svg>
            <dd className="text-lg font-semibold leading-none text-ink-900">
              {t.value}
            </dd>
            <dt className="text-[10px] uppercase tracking-wide text-muted">
              {t.label}
            </dt>
          </div>
        ))}
      </dl>

      {people.length === 0 ? (
        <EmptyState
          title="No travelers yet"
          description="Unlock editing to add everyone coming on the trip."
        />
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((person) => (
            <li key={person.id}>
              <PersonRow
                person={person}
                canEdit={canEdit}
                onChange={updatePerson}
                onRemove={() => void removePerson(person.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {canEdit ? (
        adding ? (
          <Card>
            <AddPersonForm
              onAdd={addPerson}
              onCancel={() => setAdding(false)}
            />
          </Card>
        ) : (
          <div className="flex flex-col gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAdding(true)}
              disabled={atCap}
            >
              + Add a traveler
            </Button>
            {atCap ? (
              <p className="text-xs text-muted">
                Maximum of {MAX_TRAVELERS} travelers reached.
              </p>
            ) : null}
          </div>
        )
      ) : null}
    </div>
  );
}
