-- Phase 2 foundation. Apply only after creating a Supabase project.
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create type public.app_role as enum ('admin', 'manager', 'staff');
create type public.table_status as enum ('active', 'maintenance', 'disabled');
create type public.reservation_status as enum ('pending', 'confirmed', 'cancelled', 'seated', 'completed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role public.app_role not null default 'staff',
  created_at timestamptz not null default now()
);

create table public.zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  active boolean not null default true
);

create table public.dining_tables (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid not null references public.zones(id),
  code text not null unique,
  min_capacity integer not null default 1 check (min_capacity > 0),
  max_capacity integer not null check (max_capacity >= min_capacity),
  operational_status public.table_status not null default 'active',
  position_x numeric not null default 50 check (position_x between 0 and 100),
  position_y numeric not null default 50 check (position_y between 0 and 100),
  shape text not null default 'round' check (shape in ('round', 'square', 'rectangle')),
  combinable boolean not null default false,
  features text[] not null default '{}'
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id) on delete set null,
  code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  party_size integer not null check (party_size between 1 and 100),
  status public.reservation_status not null default 'pending',
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table public.table_assignments (
  id uuid primary key default gen_random_uuid(),
  table_id uuid not null references public.dining_tables(id),
  reservation_id uuid references public.reservations(id) on delete cascade,
  hold_expires_at timestamptz,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  released_at timestamptz,
  check (ends_at > starts_at),
  check ((reservation_id is null) <> (hold_expires_at is null)),
  exclude using gist (
    table_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (released_at is null)
);

create table public.waiting_list (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  starts_at timestamptz not null,
  party_size integer not null check (party_size between 1 and 100),
  preferred_zone_id uuid references public.zones(id),
  status text not null default 'waiting' check (status in ('waiting', 'offered', 'accepted', 'expired', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_at timestamptz not null,
  active boolean not null default true,
  public_details jsonb not null default '{}'
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  public_details jsonb not null default '{}'
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.has_staff_role()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('admin', 'manager', 'staff')
  );
$$;

alter table public.profiles enable row level security;
alter table public.zones enable row level security;
alter table public.dining_tables enable row level security;
alter table public.reservations enable row level security;
alter table public.table_assignments enable row level security;
alter table public.waiting_list enable row level security;
alter table public.events enable row level security;
alter table public.promotions enable row level security;
alter table public.audit_log enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.zones, public.dining_tables, public.events, public.promotions to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.reservations, public.table_assignments, public.waiting_list to authenticated;
grant select, insert on public.audit_log to authenticated;

create policy "public reads active zones" on public.zones for select to anon, authenticated using (active);
create policy "public reads active tables" on public.dining_tables for select to anon, authenticated using (operational_status = 'active');
create policy "public reads active events" on public.events for select to anon, authenticated using (active);
create policy "public reads active promotions" on public.promotions for select to anon, authenticated using (active);
create policy "users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "staff reads reservations" on public.reservations for select to authenticated using (public.has_staff_role());
create policy "staff manages reservations" on public.reservations for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "staff manages assignments" on public.table_assignments for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "staff manages waiting list" on public.waiting_list for all to authenticated using (public.has_staff_role()) with check (public.has_staff_role());
create policy "staff reads audit" on public.audit_log for select to authenticated using (public.has_staff_role());
create policy "staff writes audit" on public.audit_log for insert to authenticated with check (public.has_staff_role());

-- Public booking must be exposed through validated server-side Edge Functions,
-- never by granting direct anonymous writes to reservations or assignments.
