create extension if not exists pgcrypto;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  nombre text,
  estado text default 'activo',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

insert into public.tenants (id, nombre, estado)
values ('00000000-0000-4000-8000-000000000001', 'Tenant demo Y-Alerta', 'activo')
on conflict (id) do nothing;

create table if not exists public.estancias (
  id uuid primary key default gen_random_uuid()
);

alter table public.estancias add column if not exists tenant_id uuid;
alter table public.estancias add column if not exists external_id text;
alter table public.estancias add column if not exists nombre text;
alter table public.estancias add column if not exists provincia text;
alter table public.estancias add column if not exists localidad text;
alter table public.estancias add column if not exists hectareas numeric;
alter table public.estancias add column if not exists estado text default 'activa';
alter table public.estancias add column if not exists owner_user_id uuid;
alter table public.estancias add column if not exists created_at timestamptz default now();
alter table public.estancias add column if not exists updated_at timestamptz default now();

update public.estancias set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;
update public.estancias set external_id = id::text where external_id is null;
update public.estancias set nombre = 'Estancia sin nombre' where nombre is null;
update public.estancias set estado = 'activa' where estado is null;

create unique index if not exists estancias_tenant_external_id_uidx
  on public.estancias(tenant_id, external_id);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid()
);

alter table public.accounts add column if not exists tenant_id uuid;
alter table public.accounts add column if not exists auth_user_id uuid;
alter table public.accounts add column if not exists email text;
alter table public.accounts add column if not exists nombre text;
alter table public.accounts add column if not exists phone text;
alter table public.accounts add column if not exists role text default 'dueno';
alter table public.accounts add column if not exists estado text default 'pendiente';
alter table public.accounts add column if not exists ultimo_acceso timestamptz;
alter table public.accounts add column if not exists created_at timestamptz default now();
alter table public.accounts add column if not exists updated_at timestamptz default now();

update public.accounts set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;
update public.accounts set nombre = coalesce(nombre, split_part(email, '@', 1), 'Cuenta sin nombre') where nombre is null;
update public.accounts set role = 'dueno' where role is null;
update public.accounts set estado = 'pendiente' where estado is null;

create unique index if not exists accounts_tenant_email_uidx
  on public.accounts(tenant_id, email)
  where email is not null;

create unique index if not exists accounts_auth_user_id_uidx
  on public.accounts(auth_user_id)
  where auth_user_id is not null;

create table if not exists public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  user_id uuid,
  role text default 'dueno',
  created_at timestamptz default now()
);

create unique index if not exists tenant_members_tenant_user_uidx
  on public.tenant_members(tenant_id, user_id);

create table if not exists public.estancia_accounts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  estancia_id text,
  account_id uuid,
  role text default 'dueno',
  created_at timestamptz default now()
);

create unique index if not exists estancia_accounts_tenant_estancia_account_uidx
  on public.estancia_accounts(tenant_id, estancia_id, account_id);

create table if not exists public.account_invitations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  account_id uuid,
  email text,
  estado text default 'pendiente',
  expires_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.estancia_perimeters (
  id uuid primary key default gen_random_uuid(),
  estancia_id text,
  coordinates jsonb,
  created_by uuid,
  updated_by uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.estancia_perimeters add column if not exists tenant_id uuid;
update public.estancia_perimeters set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;

create unique index if not exists estancia_perimeters_tenant_estancia_uidx
  on public.estancia_perimeters(tenant_id, estancia_id);

create table if not exists public.potreros (
  id uuid primary key default gen_random_uuid(),
  estancia_id text,
  nombre text,
  coordinates jsonb,
  estado text default 'activo',
  created_by uuid,
  updated_by uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.potreros add column if not exists tenant_id uuid;
update public.potreros set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;

insert into public.estancias (tenant_id, external_id, nombre, provincia, localidad, hectareas, estado)
values
  ('00000000-0000-4000-8000-000000000001', 'est-ombu', 'Estancia El Ombu', 'Corrientes', 'Mercedes', 1240, 'activa'),
  ('00000000-0000-4000-8000-000000000001', 'est-talares', 'Los Talares', 'Chaco', 'Resistencia', 680, 'pendiente_configuracion'),
  ('00000000-0000-4000-8000-000000000001', 'est-margarita', 'La Margarita', 'Santa Fe', 'Reconquista', 930, 'inactiva'),
  ('00000000-0000-4000-8000-000000000001', 'est-norte', 'Ganadera del Norte', 'Formosa', 'Pirane', 1720, 'activa')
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
on conflict (tenant_id, email) where email is not null do update set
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
on conflict (auth_user_id) where auth_user_id is not null do nothing;

insert into public.tenant_members (tenant_id, user_id, role)
select tenant_id, auth_user_id, role
from public.accounts
where auth_user_id is not null
on conflict (tenant_id, user_id) do update set role = excluded.role;

insert into public.estancia_accounts (tenant_id, estancia_id, account_id, role)
select e.tenant_id, e.id::text, a.id, 'dueno'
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

alter table public.tenants enable row level security;
alter table public.estancias enable row level security;
alter table public.accounts enable row level security;
alter table public.tenant_members enable row level security;
alter table public.estancia_accounts enable row level security;
alter table public.account_invitations enable row level security;
alter table public.estancia_perimeters enable row level security;
alter table public.potreros enable row level security;

drop policy if exists "Authenticated users can read tenants" on public.tenants;
create policy "Authenticated users can read tenants" on public.tenants for select to authenticated using (true);

drop policy if exists "Authenticated users can read estancias" on public.estancias;
create policy "Authenticated users can read estancias" on public.estancias for select to authenticated using (true);
drop policy if exists "Authenticated users can write estancias" on public.estancias;
create policy "Authenticated users can write estancias" on public.estancias for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read accounts" on public.accounts;
create policy "Authenticated users can read accounts" on public.accounts for select to authenticated using (true);
drop policy if exists "Authenticated users can write accounts" on public.accounts;
create policy "Authenticated users can write accounts" on public.accounts for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read tenant members" on public.tenant_members;
create policy "Authenticated users can read tenant members" on public.tenant_members for select to authenticated using (true);
drop policy if exists "Authenticated users can write tenant members" on public.tenant_members;
create policy "Authenticated users can write tenant members" on public.tenant_members for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read estancia accounts" on public.estancia_accounts;
create policy "Authenticated users can read estancia accounts" on public.estancia_accounts for select to authenticated using (true);
drop policy if exists "Authenticated users can write estancia accounts" on public.estancia_accounts;
create policy "Authenticated users can write estancia accounts" on public.estancia_accounts for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read account invitations" on public.account_invitations;
create policy "Authenticated users can read account invitations" on public.account_invitations for select to authenticated using (true);
drop policy if exists "Authenticated users can write account invitations" on public.account_invitations;
create policy "Authenticated users can write account invitations" on public.account_invitations for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read estancia perimeters" on public.estancia_perimeters;
create policy "Authenticated users can read estancia perimeters" on public.estancia_perimeters for select to authenticated using (true);
drop policy if exists "Authenticated users can write estancia perimeters" on public.estancia_perimeters;
create policy "Authenticated users can write estancia perimeters" on public.estancia_perimeters for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read potreros" on public.potreros;
create policy "Authenticated users can read potreros" on public.potreros for select to authenticated using (true);
drop policy if exists "Authenticated users can write potreros" on public.potreros;
create policy "Authenticated users can write potreros" on public.potreros for all to authenticated using (true) with check (true);

select
  'admin_real_final_ready' as status,
  (select count(*) from public.accounts) as accounts_count,
  (select count(*) from public.estancias) as estancias_count,
  (select count(*) from public.estancia_accounts) as estancia_accounts_count;
