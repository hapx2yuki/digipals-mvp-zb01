create extension if not exists "pgcrypto";

do $$
begin
  create type public.plan_status as enum (
    'draft',
    'collecting_availability',
    'venue_shortlist',
    'awaiting_reservation',
    'confirmed',
    'completed',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.visibility_level as enum ('private', 'invite_only', 'open');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.response_status as enum ('available', 'maybe', 'unavailable');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.consent_status as enum ('granted', 'pending', 'declined');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.channel_type as enum ('line', 'email', 'slack', 'discord');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.venue_status as enum (
    'suggested',
    'shortlisted',
    'selected',
    'reserve_intent',
    'confirmed',
    'declined'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.reservation_status as enum (
    'pending',
    'intent_sent',
    'confirmed',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.reminder_status as enum ('scheduled', 'sent', 'cancelled');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.reminder_type as enum (
    'availability_nudge',
    'venue_follow_up',
    'final_confirmation',
    'payment_reminder'
  );
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  email text not null unique,
  team_name text not null,
  role_title text not null,
  home_area text not null,
  preferred_station text not null,
  bio text not null,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  default_guest_size integer not null default 8 check (default_guest_size >= 2),
  default_budget_jpy integer not null default 6500 check (default_budget_jpy >= 0),
  preferred_areas text[] not null default '{}'::text[],
  default_reminder_hours integer[] not null default '{72,24}'::integer[],
  notifications_email boolean not null default true,
  notifications_line boolean not null default true,
  timezone text not null default 'Asia/Tokyo',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (profile_id)
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text not null,
  status public.plan_status not null default 'draft',
  meetup_theme text not null,
  area text not null,
  neighborhood text not null,
  budget_per_person_jpy integer not null check (budget_per_person_jpy >= 0),
  target_guest_count integer not null check (target_guest_count >= 1),
  current_guest_count integer not null default 0 check (current_guest_count >= 0),
  response_deadline_at timestamptz not null,
  event_start_at timestamptz,
  event_end_at timestamptz,
  selected_candidate_date_id uuid,
  selected_venue_id uuid,
  share_token text,
  share_url text,
  final_share_token text,
  final_share_url text,
  payment_link_url text,
  visibility public.visibility_level not null default 'private',
  template_label text,
  last_activity_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  archived_at timestamptz
);

create table if not exists public.plan_candidate_dates (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  label text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  response_deadline_at timestamptz not null,
  timezone text not null default 'Asia/Tokyo',
  is_locked boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_availability_consents (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  guest_name text not null,
  guest_email text,
  channel public.channel_type not null,
  consent_status public.consent_status not null default 'granted',
  consented_at timestamptz,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_availability_responses (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  candidate_date_id uuid not null references public.plan_candidate_dates(id) on delete cascade,
  guest_name text not null,
  guest_email text,
  response_status public.response_status not null,
  note text,
  responded_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_venues (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  name text not null,
  area text not null,
  nearest_station text not null,
  address text not null,
  cuisine_category text not null,
  budget_min_jpy integer not null check (budget_min_jpy >= 0),
  budget_max_jpy integer not null check (budget_max_jpy >= budget_min_jpy),
  capacity_min integer not null default 1,
  capacity_max integer not null check (capacity_max >= capacity_min),
  private_room_available boolean not null default false,
  drinking_plan_available boolean not null default false,
  reservation_phone text,
  website_url text,
  rating numeric(3, 1) not null default 4.0,
  status public.venue_status not null default 'suggested',
  note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_reservations (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  venue_id uuid not null references public.plan_venues(id) on delete cascade,
  contact_name text not null,
  status public.reservation_status not null default 'pending',
  expected_spend_jpy integer not null check (expected_spend_jpy >= 0),
  deposit_jpy integer not null default 0 check (deposit_jpy >= 0),
  intent_sent_at timestamptz,
  confirmed_at timestamptz,
  confirmation_number text,
  note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_reminders (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  reminder_type public.reminder_type not null,
  channel public.channel_type not null,
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  status public.reminder_status not null default 'scheduled',
  audience_count integer not null default 1 check (audience_count >= 1),
  message text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_memories (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  title text not null,
  summary text not null,
  photo_url text,
  spend_total_jpy integer,
  attendee_count integer,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.plan_activities (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.plans(id) on delete set null,
  activity_type text not null,
  title text not null,
  description text not null,
  actor_name text not null,
  metadata jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  plan_id uuid references public.plans(id) on delete set null,
  actor_name text,
  source text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_plans_status on public.plans(status);
create index if not exists idx_plans_area on public.plans(area);
create index if not exists idx_plans_last_activity on public.plans(last_activity_at desc);
create index if not exists idx_candidate_dates_plan on public.plan_candidate_dates(plan_id, start_at);
create index if not exists idx_consents_plan on public.plan_availability_consents(plan_id, created_at desc);
create index if not exists idx_responses_plan on public.plan_availability_responses(plan_id, responded_at desc);
create index if not exists idx_responses_candidate on public.plan_availability_responses(candidate_date_id, responded_at desc);
create index if not exists idx_venues_plan on public.plan_venues(plan_id, updated_at desc);
create index if not exists idx_reservations_plan on public.plan_reservations(plan_id, updated_at desc);
create index if not exists idx_reminders_plan on public.plan_reminders(plan_id, scheduled_for desc);
create index if not exists idx_memories_plan on public.plan_memories(plan_id, created_at desc);
create index if not exists idx_activities_plan on public.plan_activities(plan_id, created_at desc);
create index if not exists idx_analytics_plan on public.analytics_events(plan_id, created_at desc);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_user_settings_updated_at on public.user_settings;
create trigger trg_user_settings_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

drop trigger if exists trg_plans_updated_at on public.plans;
create trigger trg_plans_updated_at
before update on public.plans
for each row execute function public.set_updated_at();

drop trigger if exists trg_candidate_dates_updated_at on public.plan_candidate_dates;
create trigger trg_candidate_dates_updated_at
before update on public.plan_candidate_dates
for each row execute function public.set_updated_at();

drop trigger if exists trg_venues_updated_at on public.plan_venues;
create trigger trg_venues_updated_at
before update on public.plan_venues
for each row execute function public.set_updated_at();

drop trigger if exists trg_reservations_updated_at on public.plan_reservations;
create trigger trg_reservations_updated_at
before update on public.plan_reservations
for each row execute function public.set_updated_at();

drop trigger if exists trg_reminders_updated_at on public.plan_reminders;
create trigger trg_reminders_updated_at
before update on public.plan_reminders
for each row execute function public.set_updated_at();

drop trigger if exists trg_memories_updated_at on public.plan_memories;
create trigger trg_memories_updated_at
before update on public.plan_memories
for each row execute function public.set_updated_at();
