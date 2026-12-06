-- Dec 26 replan: navigation fields, Today-view fields and a bookings table.
-- Additive and nullable only; safe to re-run.

alter table public.places add column if not exists address text;
alter table public.places add column if not exists mode text;
alter table public.places add column if not exists google_place_id text;

alter table public.stops add column if not exists at text;
alter table public.stops add column if not exists duration_min integer;
alter table public.stops add column if not exists cost text;
alter table public.stops add column if not exists mode text;
alter table public.stops add column if not exists transit_guide_id text;
alter table public.stops add column if not exists verify boolean;
alter table public.stops add column if not exists source text;

alter table public.days add column if not exists sunset text;
alter table public.days add column if not exists driver_ids text[];
alter table public.days add column if not exists lodging jsonb;
alter table public.days add column if not exists transit_guide_ids text[];
alter table public.days add column if not exists plan_b jsonb;

-- Bookings. Tables are anon-readable, so this stores WHERE a confirmation is
-- kept (confirmation_at), never the confirmation code or a door code.
create table if not exists public.bookings (
  id text primary key,
  title text not null,
  category text not null,
  book_by date not null,
  status text not null default 'todo',
  optional boolean not null default false,
  day_id text,
  cost text,
  link text,
  owner_id text,
  confirmation_at text,
  notes text,
  source text
);

alter table public.bookings enable row level security;
drop policy if exists bookings_public_select on public.bookings;
create policy bookings_public_select on public.bookings for select using (true);

do $$
begin
  alter publication supabase_realtime add table public.bookings;
exception when duplicate_object then null;
end $$;
