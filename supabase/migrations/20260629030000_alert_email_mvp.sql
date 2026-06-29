create extension if not exists pgcrypto;

create table if not exists public.alertas (
  id uuid primary key default gen_random_uuid()
);

alter table public.alertas add column if not exists tenant_id uuid;
alter table public.alertas add column if not exists estancia_id text;
alter table public.alertas add column if not exists animal_id text;
alter table public.alertas add column if not exists animal_caravana text;
alter table public.alertas add column if not exists dispositivo_codigo text;
alter table public.alertas add column if not exists potrero_id text;
alter table public.alertas add column if not exists potrero_nombre text;
alter table public.alertas add column if not exists tipo text default 'salida_geocerca';
alter table public.alertas add column if not exists severidad text default 'critica';
alter table public.alertas add column if not exists estado text default 'abierta';
alter table public.alertas add column if not exists titulo text;
alter table public.alertas add column if not exists mensaje text;
alter table public.alertas add column if not exists metadata jsonb default '{}'::jsonb;
alter table public.alertas add column if not exists created_by uuid;
alter table public.alertas add column if not exists created_at timestamptz default now();
alter table public.alertas add column if not exists updated_at timestamptz default now();

update public.alertas set tenant_id = '00000000-0000-4000-8000-000000000001' where tenant_id is null;
update public.alertas set titulo = 'Alerta sin titulo' where titulo is null;
update public.alertas set mensaje = 'Se genero una alerta en Y-Alerta.' where mensaje is null;
update public.alertas set tipo = 'salida_geocerca' where tipo is null;
update public.alertas set severidad = 'critica' where severidad is null;
update public.alertas set estado = 'abierta' where estado is null;

create index if not exists alertas_tenant_estado_created_idx
  on public.alertas(tenant_id, estado, created_at desc);

create index if not exists alertas_estancia_created_idx
  on public.alertas(estancia_id, created_at desc);

create table if not exists public.alert_email_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  alert_id text not null,
  recipient_email text not null,
  status text not null default 'pending',
  provider text not null default 'resend',
  provider_message_id text,
  error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create unique index if not exists alert_email_logs_alert_recipient_uidx
  on public.alert_email_logs(alert_id, recipient_email);

create index if not exists alert_email_logs_sent_day_idx
  on public.alert_email_logs(sent_at)
  where status = 'sent';

alter table public.alertas enable row level security;
alter table public.alert_email_logs enable row level security;

drop policy if exists "Authenticated users can read alertas" on public.alertas;
create policy "Authenticated users can read alertas" on public.alertas
  for select to authenticated using (true);

drop policy if exists "Authenticated users can write alertas" on public.alertas;
create policy "Authenticated users can write alertas" on public.alertas
  for all to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can read alert email logs" on public.alert_email_logs;
create policy "Authenticated users can read alert email logs" on public.alert_email_logs
  for select to authenticated using (true);
