// Push the plan in src/lib/seed/trip-seed.ts into Supabase, so the live site
// matches the code. Run: npm run sync-seed   (reads .env.local)
//
// - Upserts trip, places, days, stops, budget, photos, weather, bookings,
//   checklist and decisions.
// - Keeps what people changed in the app: booking status/owner/where the
//   confirmation is, checklist ticks/assignees, decision answers, RSVPs.
//   Expenses are never touched.
// - Deletes seed-owned rows that are no longer in the seed. Rows created in the
//   app (ids ending in -<13-digit timestamp>) are never deleted.
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. No schema
// changes: run migrations in the Supabase SQL editor first.
import { createClient } from "@supabase/supabase-js";
import { recordToRow } from "../src/lib/data/mapping";
import {
  bookings,
  budgetItems,
  checklistItems,
  openDecisions,
  people,
  photos,
  places,
  trip,
  weatherCards,
} from "../src/lib/seed/trip-seed";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
// --dry-run: report unknown columns and what would be deleted; write nothing.
const DRY = process.argv.includes("--dry-run");
const APP_CREATED = /-\d{13}(-[a-z0-9]+)?$/;

function omit<T extends object>(obj: T, keys: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
}

async function upsert(table: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  if (DRY) {
    const { data, error } = await db.from(table).select("*").limit(1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const cols = data?.[0] ? new Set(Object.keys(data[0])) : null;
    const unknown = cols ? [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => !cols.has(k)) : [];
    console.log(`[dry] ${table}: ${rows.length} rows${unknown.length ? `, UNKNOWN COLUMNS: ${unknown.join(", ")}` : ""}`);
    return;
  }
  const { error } = await db.from(table).upsert(rows);
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`upserted ${rows.length} ${table}`);
}

/** Upsert, but for rows that already exist leave the listed (user-edited) columns alone. */
async function upsertKeeping(table: string, rows: Record<string, unknown>[], keep: string[]) {
  const { data, error } = await db.from(table).select("id");
  if (error) throw new Error(`${table}: ${error.message}`);
  const existing = new Set((data ?? []).map((r: { id: string }) => r.id));
  if (DRY) return upsert(table, rows);
  const fresh = rows.filter((r) => !existing.has(r.id as string));
  const old = rows.filter((r) => existing.has(r.id as string)).map((r) => omit(r, keep));
  await upsert(table, fresh);
  for (const row of old) {
    const { error: e } = await db.from(table).update(row).eq("id", row.id as string);
    if (e) throw new Error(`${table} ${row.id}: ${e.message}`);
  }
  if (old.length) console.log(`updated ${old.length} ${table} (kept ${keep.join(", ")})`);
}

/** Delete seed-owned rows that aren't in the seed any more. */
async function prune(table: string, keepIds: string[]) {
  const { data, error } = await db.from(table).select("id");
  if (error) throw new Error(`${table}: ${error.message}`);
  const keepSet = new Set(keepIds);
  const stale = (data ?? []).map((r: { id: string }) => r.id).filter((id) => !keepSet.has(id) && !APP_CREATED.test(id));
  if (stale.length === 0) return;
  if (DRY) {
    console.log(`[dry] would delete ${stale.length} ${table}: ${stale.join(", ")}`);
    return;
  }
  const { error: e } = await db.from(table).delete().in("id", stale);
  if (e) throw new Error(`${table} prune: ${e.message}`);
  console.log(`deleted ${stale.length} old ${table}: ${stale.join(", ")}`);
}

async function main() {
  const { days, ...tripRow } = trip;
  await upsert("trips", [recordToRow(tripRow)]);

  await upsert("places", places.map((p) => recordToRow(p)));

  await upsert(
    "days",
    days.map((d) => recordToRow({ ...omit(d, ["stops", "theme"]), tripId: trip.id })),
  );

  const stops = days.flatMap((d) => d.stops.map((s) => recordToRow({ ...s, dayId: d.id })));
  // Stops first (they reference places), then places.
  await prune("stops", stops.map((s) => s.id as string));
  await upsert("stops", stops);
  // Photos can point at places, so settle them before pruning places.
  await upsert("photos", photos.map((p) => recordToRow(p)));
  await prune("photos", photos.map((p) => p.id));
  await prune("places", places.map((p) => p.id));

  await upsert("budget_items", budgetItems.map((b) => recordToRow(b)));
  await prune("budget_items", budgetItems.map((b) => b.id));

  await upsert("weather_cards", weatherCards.map((w) => recordToRow(w)));
  await prune("weather_cards", weatherCards.map((w) => w.id));

  await upsertKeeping("bookings", bookings.map((b) => recordToRow(b)), ["status", "owner_id", "confirmation_at"]);
  await prune("bookings", bookings.map((b) => b.id));
  await upsertKeeping("checklist_items", checklistItems.map((c) => recordToRow(c)), ["checked", "assignee_id"]);
  await upsertKeeping("open_decisions", openDecisions.map((o) => recordToRow(o)), ["resolved", "resolution"]);
  await prune("open_decisions", openDecisions.map((o) => o.id));
  await upsertKeeping("people", people.map((p) => recordToRow(p)), ["rsvp", "name", "is_adult", "can_drive", "avatar_color"]);

  console.log(DRY ? "Dry run done. Nothing was written." : "Done. The live site now matches trip-seed.ts.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
