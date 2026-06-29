create extension if not exists pgcrypto;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  estado text not null default 'activo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.tenants (id, nombre, estado)
values ('00000000-0000-4000-8000-000000000001', 'Tenant demo Y-Alerta', 'activo')
on conflict (id) do nothing;

alter table public.estancias add column if not exists tenant_id uuid;
alter table public.estancias add column if not exists external_id text;
alter table public.estancias add column if not exists nombre text;
alter table public.estancias add column if not exists provincia text;
alter table public.estancias add column if not exists localidad text;
alter table public.estancias add column if not exists hectareas numeric;
alter table public.estancias add column if not exists estado text;
alter table public.estancias add column if not exists owner_user_id uuid;
alter table public.estancias add column if not exists created_at timestamptz not null default now();
alter table public.estancias add column if not exists updated_at timestamptz not null default now();

update public.estancias set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;
update public.estancias set external_id = id::text where external_id is null;
update public.estancias set nombre = 'Estancia sin nombre' where nombre is null;
update public.estancias set estado = 'activa' where estado is null;

create unique index if not exists estancias_tenant_external_id_uidx
  on public.estancias(tenant_id, external_id);

select
  'estancias_schema_ready' as status,
  exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'estancias' and column_name = 'external_id'
  ) as has_external_id;
