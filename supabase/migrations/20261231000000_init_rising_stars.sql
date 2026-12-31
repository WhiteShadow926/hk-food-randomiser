-- Phase 4: 小屁孩飯堂 (HK Food Randomiser) Cloud Database Schema
-- Compliant zero-scraping Rising Stars architecture on Supabase Free Tier ($0/month)

create table if not exists public.restaurants (
  id text primary key,
  name_zh text not null,
  name_en text not null,
  signature_dish_zh text not null,
  signature_dish_en text not null,
  genre text not null,
  district text not null,
  price_tier text not null,
  lat double precision not null,
  lng double precision not null,
  has_openrice_booking boolean not null default false,
  openrice_url text not null,
  vibe_tag_zh text not null,
  vibe_tag_en text not null,
  baseline_growth_score integer not null default 15,
  pulse_count_7d integer not null default 0,
  pulse_count_30d integer not null default 0,
  rising_score integer not null default 15,
  is_rising_star boolean not null default false,
  rising_badge_zh text,
  rising_badge_en text,
  updated_at timestamptz not null default now()
);

create table if not exists public.restaurant_pulses (
  id uuid primary key default gen_random_uuid(),
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  client_fingerprint text not null check (char_length(client_fingerprint) between 8 and 64),
  created_at timestamptz not null default now(),
  created_day date not null default ((now() at time zone 'Asia/Hong_Kong')::date),
  unique (restaurant_id, client_fingerprint, created_day)
);

create index if not exists idx_restaurant_pulses_created_at
  on public.restaurant_pulses (created_at desc);

create index if not exists idx_restaurant_pulses_restaurant_id
  on public.restaurant_pulses (restaurant_id);

-- Strict Row-Level Security (RLS)
alter table public.restaurants enable row level security;
alter table public.restaurant_pulses enable row level security;

drop policy if exists "Allow public read restaurants" on public.restaurants;
create policy "Allow public read restaurants"
  on public.restaurants
  for select
  to anon, authenticated
  using (true);

-- Anonymous clients cannot directly mutate restaurants or read raw fingerprints;
-- they record "Tried & Loved Recently" pulses strictly through this rate-limited RPC.
create or replace function public.record_restaurant_pulse(
  p_restaurant_id text,
  p_fingerprint text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inserted boolean := false;
  v_pulse_30d integer := 0;
  v_rising_score integer := 0;
begin
  if p_fingerprint is null or char_length(p_fingerprint) < 8 or char_length(p_fingerprint) > 64 then
    raise exception 'Invalid client fingerprint';
  end if;

  insert into public.restaurant_pulses (restaurant_id, client_fingerprint)
  values (p_restaurant_id, p_fingerprint)
  on conflict (restaurant_id, client_fingerprint, created_day) do nothing;

  if found then
    v_inserted := true;
    update public.restaurants
    set
      pulse_count_7d = pulse_count_7d + 1,
      pulse_count_30d = pulse_count_30d + 1,
      rising_score = rising_score + 5,
      updated_at = now()
    where id = p_restaurant_id
    returning pulse_count_30d, rising_score into v_pulse_30d, v_rising_score;
  else
    select pulse_count_30d, rising_score
    into v_pulse_30d, v_rising_score
    from public.restaurants
    where id = p_restaurant_id;
  end if;

  return jsonb_build_object(
    'inserted', v_inserted,
    'pulse_count_30d', coalesce(v_pulse_30d, 0),
    'rising_score', coalesce(v_rising_score, 0)
  );
end;
$$;

grant execute on function public.record_restaurant_pulse(text, text) to anon, authenticated;
