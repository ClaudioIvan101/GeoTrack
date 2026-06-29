create extension if not exists pgcrypto;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  estado text not null default 'activo' check (estado in ('activo', 'inactivo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.tenants (id, nombre, estado)
values ('00000000-0000-4000-8000-000000000001', 'Tenant demo Y-Alerta', 'activo')
on conflict (id) do nothing;

create table if not exists public.estancias (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  external_id text not null,
  nombre text not null,
  provincia text null,
  localidad text null,
  hectareas numeric null,
  estado text not null default 'activa' check (estado in ('activa', 'pendiente_configuracion', 'inactiva')),
  owner_user_id uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, external_id)
);

alter table public.estancias
  add column if not exists tenant_id uuid null references public.tenants(id) on delete cascade;

alter table public.estancias
  add column if not exists external_id text null;

alter table public.estancias
  add column if not exists nombre text null;

alter table public.estancias
  add column if not exists provincia text null;

alter table public.estancias
  add column if not exists localidad text null;

alter table public.estancias
  add column if not exists hectareas numeric null;

alter table public.estancias
  add column if not exists estado text null;

alter table public.estancias
  add column if not exists owner_user_id uuid null references auth.users(id) on delete set null;

alter table public.estancias
  add column if not exists created_at timestamptz not null default now();

alter table public.estancias
  add column if not exists updated_at timestamptz not null default now();

update public.estancias set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;

update public.estancias set external_id = id::text where external_id is null;

update public.estancias set nombre = 'Estancia sin nombre' where nombre is null;

update public.estancias set estado = 'activa' where estado is null;

alter table public.estancias
  alter column tenant_id set not null;

alter table public.estancias
  alter column external_id set not null;

alter table public.estancias
  alter column nombre set not null;

alter table public.estancias
  alter column estado set not null;

create unique index if not exists estancias_tenant_external_id_uidx
  on public.estancias(tenant_id, external_id);

create table if not exists public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'dueno' check (role in ('superadmin', 'dueno')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  auth_user_id uuid null references auth.users(id) on delete set null,
  email text not null,
  nombre text not null,
  phone text null,
  role text not null default 'dueno' check (role in ('superadmin', 'dueno')),
  estado text not null default 'pendiente' check (estado in ('activo', 'pendiente', 'inactivo')),
  ultimo_acceso timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, email),
  unique (auth_user_id)
);

create table if not exists public.estancia_accounts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  estancia_id uuid not null references public.estancias(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  role text not null default 'dueno' check (role in ('superadmin', 'dueno')),
  created_at timestamptz not null default now(),
  unique (tenant_id, estancia_id, account_id)
);

create table if not exists public.account_invitations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  email text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'enviada', 'aceptada', 'cancelada', 'expirada')),
  expires_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.estancia_perimeters
  add column if not exists tenant_id uuid null references public.tenants(id) on delete cascade;

update public.estancia_perimeters set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;

alter table public.estancia_perimeters
  alter column tenant_id set not null;

alter table public.potreros
  add column if not exists tenant_id uuid null references public.tenants(id) on delete cascade;

update public.potreros set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;

alter table public.potreros
  alter column tenant_id set not null;

alter table public.estancia_perimeters
  drop constraint if exists estancia_perimeters_estancia_id_key;

alter table public.estancia_perimeters
  drop constraint if exists estancia_perimeters_tenant_estancia_key;

create unique index if not exists estancia_perimeters_tenant_estancia_uidx
  on public.estancia_perimeters(tenant_id, estancia_id);

insert into public.estancias (id, tenant_id, external_id, nombre, provincia, localidad, hectareas, estado)
values
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001', 'est-ombu', 'Estancia El Ombu', 'Corrientes', 'Mercedes', 1240, 'activa'),
  ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000001', 'est-talares', 'Los Talares', 'Chaco', 'Resistencia', 680, 'pendiente_configuracion'),
  ('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000001', 'est-margarita', 'La Margarita', 'Santa Fe', 'Reconquista', 930, 'inactiva'),
  ('00000000-0000-4000-8000-000000000104', '00000000-0000-4000-8000-000000000001', 'est-norte', 'Ganadera del Norte', 'Formosa', 'Pirane', 1720, 'activa')
on conflict (tenant_id, external_id) do update set
  nombre = excluded.nombre,
  provincia = excluded.provincia,
  localidad = excluded.localidad,
  hectareas = excluded.hectareas,
  estado = excluded.estado,
  updated_at = now();

insert into public.accounts (tenant_id, email, nombre, role, estado)
values
  ('00000000-0000-4000-8000-000000000001', 'admin@geotrack.com', 'Axel Administrador', 'superadmin', 'activo'),
  ('00000000-0000-4000-8000-000000000001', 'gregorio@estanciaombu.com', 'Gregorio Videla', 'dueno', 'activo'),
  ('00000000-0000-4000-8000-000000000001', 'sofia@lostalares.com', 'Sofia Alvarez', 'dueno', 'pendiente'),
  ('00000000-0000-4000-8000-000000000001', 'martin@lamargarita.com', 'Martin Rojas', 'dueno', 'inactivo'),
  ('00000000-0000-4000-8000-000000000001', 'clara@ganaderanorte.com', 'Clara Pereyra', 'dueno', 'activo')
on conflict (tenant_id, email) do update set
  nombre = excluded.nombre,
  role = excluded.role,
  estado = excluded.estado,
  updated_at = now();

update public.accounts a
set auth_user_id = u.id,
    estado = case when a.estado = 'pendiente' then 'activo' else a.estado end,
    updated_at = now()
from auth.users u
where lower(u.email) = lower(a.email)
  and a.auth_user_id is null;

insert into public.accounts (tenant_id, auth_user_id, email, nombre, role, estado)
select
  '00000000-0000-4000-8000-000000000001',
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  'superadmin',
  'activo'
from auth.users u
where u.email is not null
on conflict (auth_user_id) do nothing;

insert into public.tenant_members (tenant_id, user_id, role)
select tenant_id, auth_user_id, role
from public.accounts
where auth_user_id is not null
on conflict (tenant_id, user_id) do update set role = excluded.role;

insert into public.estancia_accounts (tenant_id, estancia_id, account_id, role)
select e.tenant_id, e.id, a.id, 'dueno'
from public.estancias e
join public.accounts a on a.tenant_id = e.tenant_id
where (e.external_id = 'est-ombu' and a.email = 'gregorio@estanciaombu.com')
   or (e.external_id = 'est-talares' and a.email = 'sofia@lostalares.com')
   or (e.external_id = 'est-margarita' and a.email = 'martin@lamargarita.com')
   or (e.external_id = 'est-norte' and a.email = 'clara@ganaderanorte.com')
on conflict (tenant_id, estancia_id, account_id) do nothing;

insert into public.account_invitations (tenant_id, account_id, email, estado, expires_at)
select tenant_id, id, email, 'pendiente', now() + interval '14 days'
from public.accounts
where estado = 'pendiente'
on conflict do nothing;

create index if not exists accounts_tenant_id_idx on public.accounts(tenant_id);
create index if not exists accounts_auth_user_id_idx on public.accounts(auth_user_id);
create index if not exists estancia_accounts_tenant_estancia_idx on public.estancia_accounts(tenant_id, estancia_id);
create index if not exists estancia_accounts_account_id_idx on public.estancia_accounts(account_id);
create index if not exists account_invitations_account_id_idx on public.account_invitations(account_id);

alter table public.accounts enable row level security;
alter table public.estancia_accounts enable row level security;
alter table public.account_invitations enable row level security;
alter table public.tenants enable row level security;
alter table public.estancias enable row level security;
alter table public.tenant_members enable row level security;

drop policy if exists "Authenticated users can read tenants" on public.tenants;
create policy "Authenticated users can read tenants"
  on public.tenants
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can read estancias" on public.estancias;
create policy "Authenticated users can read estancias"
  on public.estancias
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write estancias" on public.estancias;
create policy "Authenticated users can write estancias"
  on public.estancias
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can read tenant members" on public.tenant_members;
create policy "Authenticated users can read tenant members"
  on public.tenant_members
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write tenant members" on public.tenant_members;
create policy "Authenticated users can write tenant members"
  on public.tenant_members
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can read accounts" on public.accounts;
create policy "Authenticated users can read accounts"
  on public.accounts
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write accounts" on public.accounts;
create policy "Authenticated users can write accounts"
  on public.accounts
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can read estancia accounts" on public.estancia_accounts;
create policy "Authenticated users can read estancia accounts"
  on public.estancia_accounts
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write estancia accounts" on public.estancia_accounts;
create policy "Authenticated users can write estancia accounts"
  on public.estancia_accounts
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can read account invitations" on public.account_invitations;
create policy "Authenticated users can read account invitations"
  on public.account_invitations
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write account invitations" on public.account_invitations;
create policy "Authenticated users can write account invitations"
  on public.account_invitations
  for all
  to authenticated
  using (true)
  with check (true);

select
  'admin_real_ready' as status,
  (select count(*) from public.accounts) as accounts_count,
  (select count(*) from public.estancias) as estancias_count,
  (select count(*) from public.estancia_accounts) as estancia_accounts_count;
