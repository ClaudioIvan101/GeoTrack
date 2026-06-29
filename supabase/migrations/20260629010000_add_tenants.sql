create extension if not exists pgcrypto;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  estado text not null default 'activo' check (estado in ('activo', 'inactivo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid null references public.tenants(id) on delete set null,
  email text not null,
  nombre text null,
  role text not null default 'dueno' check (role in ('superadmin', 'dueno')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'dueno' check (role in ('superadmin', 'dueno')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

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

insert into public.tenants (id, nombre, estado)
values ('00000000-0000-4000-8000-000000000001', 'Tenant demo Y-Alerta', 'activo')
on conflict (id) do nothing;

do $$
begin
  if to_regclass('public.profiles') is not null then
    execute 'alter table public.profiles add column if not exists tenant_id uuid null';
    execute 'alter table public.profiles drop constraint if exists profiles_tenant_id_fkey';
    execute 'alter table public.profiles add constraint profiles_tenant_id_fkey foreign key (tenant_id) references public.tenants(id) on delete set null';
  end if;

  if to_regclass('public.tenant_members') is not null then
    execute 'alter table public.tenant_members add column if not exists tenant_id uuid null';
    execute 'update public.tenant_members set tenant_id = ''00000000-0000-4000-8000-000000000001'' where tenant_id is null';
    execute 'alter table public.tenant_members alter column tenant_id set not null';
    execute 'alter table public.tenant_members drop constraint if exists tenant_members_tenant_id_fkey';
    execute 'alter table public.tenant_members add constraint tenant_members_tenant_id_fkey foreign key (tenant_id) references public.tenants(id) on delete cascade';
  end if;

  if to_regclass('public.estancias') is not null then
    execute 'alter table public.estancias add column if not exists tenant_id uuid null';
    execute 'update public.estancias set tenant_id = ''00000000-0000-4000-8000-000000000001'' where tenant_id is null';
    execute 'alter table public.estancias alter column tenant_id set not null';
    execute 'alter table public.estancias drop constraint if exists estancias_tenant_id_fkey';
    execute 'alter table public.estancias add constraint estancias_tenant_id_fkey foreign key (tenant_id) references public.tenants(id) on delete cascade';
  end if;
end $$;

do $$
begin
  if to_regclass('public.estancia_perimeters') is not null then
    execute 'alter table public.estancia_perimeters add column if not exists tenant_id uuid null';

    execute 'update public.estancia_perimeters set tenant_id = ''00000000-0000-4000-8000-000000000001'' where tenant_id is null';

    execute 'alter table public.estancia_perimeters alter column tenant_id set not null';

    execute 'alter table public.estancia_perimeters drop constraint if exists estancia_perimeters_tenant_id_fkey';

    execute 'alter table public.estancia_perimeters add constraint estancia_perimeters_tenant_id_fkey foreign key (tenant_id) references public.tenants(id) on delete cascade';
  end if;
end $$;

do $$
begin
  if to_regclass('public.potreros') is not null then
    execute 'alter table public.potreros add column if not exists tenant_id uuid null';

    execute 'update public.potreros set tenant_id = ''00000000-0000-4000-8000-000000000001'' where tenant_id is null';

    execute 'alter table public.potreros alter column tenant_id set not null';

    execute 'alter table public.potreros drop constraint if exists potreros_tenant_id_fkey';

    execute 'alter table public.potreros add constraint potreros_tenant_id_fkey foreign key (tenant_id) references public.tenants(id) on delete cascade';
  end if;
end $$;

do $$
begin
  if to_regclass('public.estancia_perimeters') is not null then
    execute 'alter table public.estancia_perimeters drop constraint if exists estancia_perimeters_estancia_id_key';

    execute 'alter table public.estancia_perimeters drop constraint if exists estancia_perimeters_tenant_estancia_key';

    execute 'alter table public.estancia_perimeters add constraint estancia_perimeters_tenant_estancia_key unique (tenant_id, estancia_id)';
  end if;
end $$;

do $$
begin
  if to_regclass('public.estancia_perimeters') is not null then
    execute 'create index if not exists estancia_perimeters_tenant_id_idx on public.estancia_perimeters(tenant_id)';
  end if;

  if to_regclass('public.potreros') is not null then
    execute 'create index if not exists potreros_tenant_estancia_idx on public.potreros(tenant_id, estancia_id)';
  end if;
end $$;
create index if not exists profiles_tenant_id_idx on public.profiles(tenant_id);
create index if not exists tenant_members_user_id_idx on public.tenant_members(user_id);
create index if not exists estancias_tenant_id_idx on public.estancias(tenant_id);

alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.tenant_members enable row level security;
alter table public.estancias enable row level security;

drop policy if exists "Authenticated users can read tenants" on public.tenants;
create policy "Authenticated users can read tenants"
  on public.tenants
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can read profiles" on public.profiles;
create policy "Authenticated users can read profiles"
  on public.profiles
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can write profiles" on public.profiles;
create policy "Authenticated users can write profiles"
  on public.profiles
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
