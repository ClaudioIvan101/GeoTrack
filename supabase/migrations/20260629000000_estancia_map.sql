create extension if not exists pgcrypto;

create table if not exists public.estancia_perimeters (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid null,
  estancia_id text not null,
  coordinates jsonb not null,
  created_by uuid null references auth.users(id) on delete set null,
  updated_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint estancia_perimeters_estancia_id_key unique (estancia_id),
  constraint estancia_perimeters_coordinates_polygon check (coordinates->>'type' = 'Polygon')
);

create table if not exists public.potreros (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid null,
  estancia_id text not null,
  nombre text not null,
  coordinates jsonb not null,
  estado text not null default 'activo' check (estado in ('activo', 'inactivo')),
  created_by uuid null references auth.users(id) on delete set null,
  updated_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint potreros_coordinates_polygon check (coordinates->>'type' = 'Polygon')
);

create index if not exists potreros_estancia_id_idx on public.potreros(estancia_id);

alter table public.estancia_perimeters enable row level security;
alter table public.potreros enable row level security;

drop policy if exists "Authenticated users can read estancia perimeters" on public.estancia_perimeters;
create policy "Authenticated users can read estancia perimeters"
  on public.estancia_perimeters
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write estancia perimeters" on public.estancia_perimeters;
create policy "Authenticated users can write estancia perimeters"
  on public.estancia_perimeters
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can read potreros" on public.potreros;
create policy "Authenticated users can read potreros"
  on public.potreros
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write potreros" on public.potreros;
create policy "Authenticated users can write potreros"
  on public.potreros
  for all
  to authenticated
  using (true)
  with check (true);
