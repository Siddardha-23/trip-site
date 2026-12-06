"use client";

import { useState } from "react";
import { useEditor } from "@/hooks/use-editor";
import { useEntityList } from "@/hooks/use-entity-list";
import { upsert } from "@/lib/data/repository";
import { bookings as seedBookings, people, trip } from "@/lib/seed/trip-seed";
import type { Booking, BookingStatus } from "@/lib/types";

const STATUS_LABEL: Record<BookingStatus, string> = {
  todo: "To book",
  booked: "Booked",
  skipped: "Skipped",
};

function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function BookingRow({ booking, canEdit }: { booking: Booking; canEdit: boolean }) {
  const [saving, setSaving] = useState(false);
  const [where, setWhere] = useState(booking.confirmationAt ?? "");
  const owner = people.find((p) => p.id === booking.ownerId)?.name;
  const day = trip.days.find((d) => d.id === booking.dayId);

  async function save(patch: Partial<Booking>) {
    setSaving(true);
    try {
      await upsert("bookings", { ...booking, ...patch });
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-base font-extrabold text-ink-900">{booking.title}</span>
          <span className="flex flex-wrap gap-1.5 text-sm font-bold">
            <span className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">Book by {shortDate(booking.bookBy)}</span>
            {day ? <span className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">For day {day.dayNumber}</span> : null}
            {booking.cost ? <span className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">{booking.cost}</span> : null}
            {booking.optional ? <span className="rounded-md bg-sand-100 px-2 py-0.5 text-muted">Optional</span> : null}
            {owner ? <span className="rounded-md bg-sand-100 px-2 py-0.5 text-ink-800">{owner}</span> : null}
          </span>
        </div>
        <span
          className={`shrink-0 rounded-md px-2 py-1 text-sm font-extrabold ${
            booking.status === "booked"
              ? "bg-ember-500 text-white"
              : booking.status === "skipped"
                ? "bg-sand-100 text-muted"
                : "bg-rose-400 text-white"
          }`}
        >
          {STATUS_LABEL[booking.status]}
        </span>
      </div>

      {booking.notes ? <p className="text-sm leading-relaxed text-ink-800">{booking.notes}</p> : null}
      {booking.status === "booked" && booking.confirmationAt ? (
        <p className="text-sm text-ink-800">Confirmation is in: <b>{booking.confirmationAt}</b></p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {booking.link ? (
          <a
            href={booking.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg bg-ember-500 px-4 text-sm font-bold text-white hover:bg-ember-600"
          >
            Open booking site
          </a>
        ) : null}
        {canEdit ? (
          <>
            {(["todo", "booked", "skipped"] as BookingStatus[])
              .filter((s) => s !== booking.status)
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={saving}
                  onClick={() => save({ status: s })}
                  className="inline-flex min-h-11 items-center rounded-lg border border-sand-300 px-4 text-sm font-bold text-ink-900 hover:bg-sand-100 disabled:opacity-50"
                >
                  Mark {STATUS_LABEL[s].toLowerCase()}
                </button>
              ))}
          </>
        ) : null}
      </div>

      {canEdit && booking.status === "booked" ? (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void save({ confirmationAt: where.trim() || undefined });
          }}
        >
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-bold text-muted">
            Where is the confirmation? (not the code)
            <input
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              placeholder="e.g. Harika's email, pinned in WhatsApp"
              className="min-h-11 rounded-lg border border-sand-300 bg-surface px-3 text-base text-ink-900"
            />
          </label>
          <button type="submit" disabled={saving} className="min-h-11 rounded-lg bg-ink-900 px-4 text-sm font-bold text-white disabled:opacity-50">
            Save
          </button>
        </form>
      ) : null}
    </li>
  );
}

/**
 * What to book, by when, and where each confirmation lives. Codes and door
 * numbers stay in email/WhatsApp: this data is readable by anyone with the link.
 */
export function BookingsHub() {
  const { canEdit } = useEditor();
  const { items } = useEntityList("bookings", seedBookings);
  const sorted = [...items].sort((a, b) => a.bookBy.localeCompare(b.bookBy));
  const groups: { title: string; status: BookingStatus }[] = [
    { title: "To book", status: "todo" },
    { title: "Booked", status: "booked" },
    { title: "Skipped", status: "skipped" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {groups.map(({ title, status }) => {
        const list = sorted.filter((b) => b.status === status);
        if (list.length === 0) return null;
        return (
          <section key={status} className="flex flex-col gap-3">
            <h2 className="text-lg font-extrabold text-ink-900">
              {title} <span className="text-muted">({list.length})</span>
            </h2>
            <ul className="flex flex-col gap-3">
              {list.map((b) => (
                <BookingRow key={b.id} booking={b} canEdit={canEdit} />
              ))}
            </ul>
          </section>
        );
      })}
      {!canEdit ? (
        <p className="text-sm text-muted">Unlock editing (top right) to mark things booked.</p>
      ) : null}
    </div>
  );
}
