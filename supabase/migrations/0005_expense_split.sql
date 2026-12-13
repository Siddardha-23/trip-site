-- Splitwise-style unequal splits on expenses. Additive and nullable; safe to re-run.
-- Run once in the Supabase SQL editor.
--
-- expenses.split is null for an equal split between participant_ids, or
-- {"mode": "exact" | "shares" | "percent", "parts": {"person-1": 12.5, ...}}.
-- Until this runs, the site still saves equal splits; unequal ones get a
-- "needs a one-time database update" message.
--
-- Receipts need no column: files live in the PRIVATE Storage bucket "receipts",
-- named "<expense id>__<timestamp>-<name>", and are served as short-lived signed
-- URLs by /api/receipts. The route creates the bucket on first upload.

alter table public.expenses add column if not exists split jsonb;

-- Make PostgREST see the new column right away.
notify pgrst, 'reload schema';
