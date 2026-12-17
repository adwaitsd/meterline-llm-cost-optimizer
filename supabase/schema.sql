-- Run this file in the Supabase SQL editor before enabling persistence.
create extension if not exists pgcrypto;

create table if not exists public.public_reports (
  id uuid primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_name text,
  role text,
  spend_band text,
  report_id uuid not null references public.public_reports(id) on delete cascade,
  intent text not null check (intent in ('save-report', 'price-alert')),
  created_at timestamptz not null default now()
);
create index if not exists leads_report_id_idx on public.leads(report_id);
create index if not exists leads_created_at_idx on public.leads(created_at desc);

-- IP addresses are never stored. The application stores a salted SHA-256 hash.
create table if not exists public.request_limits (
  key_hash text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0,
  updated_at timestamptz not null default now()
);

create or replace function public.check_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  insert into public.request_limits (key_hash, window_started_at, request_count)
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update set
    request_count = case
      when public.request_limits.window_started_at + make_interval(secs => p_window_seconds) <= now() then 1
      else public.request_limits.request_count + 1
    end,
    window_started_at = case
      when public.request_limits.window_started_at + make_interval(secs => p_window_seconds) <= now() then now()
      else public.request_limits.window_started_at
    end,
    updated_at = now()
  returning request_count into current_count;

  return current_count <= p_limit;
end;
$$;

create table if not exists public.daily_llm_budget (
  usage_day date primary key,
  reserved_usd numeric(12, 4) not null default 0,
  updated_at timestamptz not null default now()
);

-- Reservations are intentionally not refunded after a provider timeout. This
-- overcounts rather than risking that concurrent requests exceed the daily cap.
create or replace function public.reserve_llm_budget(
  p_day date,
  p_amount_usd numeric,
  p_daily_limit_usd numeric
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  reserved numeric(12, 4);
begin
  insert into public.daily_llm_budget (usage_day, reserved_usd)
  values (p_day, p_amount_usd)
  on conflict (usage_day) do update set
    reserved_usd = public.daily_llm_budget.reserved_usd + excluded.reserved_usd,
    updated_at = now()
  where public.daily_llm_budget.reserved_usd + excluded.reserved_usd <= p_daily_limit_usd
  returning reserved_usd into reserved;

  return found;
end;
$$;

alter table public.public_reports enable row level security;
alter table public.leads enable row level security;
alter table public.request_limits enable row level security;
alter table public.daily_llm_budget enable row level security;

-- No anon/authenticated policies are created. Server routes use the service
-- role key; never expose that key in a browser bundle.
revoke all on public.public_reports from anon, authenticated;
revoke all on public.leads from anon, authenticated;
revoke all on public.request_limits from anon, authenticated;
revoke all on public.daily_llm_budget from anon, authenticated;
revoke all on function public.check_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.reserve_llm_budget(date, numeric, numeric) from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, integer) to service_role;
grant execute on function public.reserve_llm_budget(date, numeric, numeric) to service_role;
