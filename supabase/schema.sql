-- Hardened Supabase Schema for Predator (Strict Row Level Security Enabled)

create table if not exists public.crm_telemetry (
  id text primary key default 'global',
  total_visitors integer not null default 0,
  total_feedbacks integer not null default 0,
  total_time_spent_sec integer not null default 0,
  avg_time_spent_sec integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.client_reviews (
  id text primary key,
  name text not null,
  role text not null,
  rating smallint not null check (rating >= 1 and rating <= 5),
  recommend boolean not null default true,
  service_tag text not null,
  message text not null,
  time_spent_on_site_sec integer not null default 0,
  auto_reward_percent smallint not null default 2,
  reward_status text not null default 'Auto-Credited 2%',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.crm_leads (
  id text primary key,
  name text not null default 'unknown',
  email text,
  channel text not null,
  is_complaint boolean not null default false,
  selected_services text[] not null default '{}',
  selected_plan text,
  client_requirement text,
  solution_provided text,
  assigned_handler_email text,
  feedback_given text,
  is_partial boolean not null default true,
  missing_fields text[] not null default '{}',
  time_spent_on_site_sec integer not null default 0,
  notes text,
  status text not null default 'New',
  auto_reply_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.team_notifications (
  id text primary key,
  lead_id text references public.crm_leads(id) on delete cascade,
  user_name text not null default 'unknown',
  user_email text,
  channel text not null,
  is_complaint boolean not null default false,
  assigned_handler_email text,
  client_requirement text,
  solution_provided text,
  missing_fields text[] not null default '{}',
  status text not null default 'Pending Team Action',
  created_at timestamptz not null default now()
);

create table if not exists public.website_ads (
  id text primary key,
  ad_type text not null default 'photo',
  placement text not null default 'front',
  show_one_minute_popup boolean not null default true,
  headline_text text not null,
  overlay_text text not null,
  cta_label text not null default 'Explore Promotion',
  target_url text not null default '#services',
  image_data_url text,
  video_url text,
  video_duration_sec integer not null default 8,
  active boolean not null default false,
  impressions integer not null default 0,
  clicks integer not null default 0,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on every table
alter table public.crm_telemetry enable row level security;
alter table public.client_reviews enable row level security;
alter table public.crm_leads enable row level security;
alter table public.team_notifications enable row level security;
alter table public.website_ads enable row level security;

-- Public (anon): read only verified reviews and active ads
drop policy if exists "Public can read verified reviews" on public.client_reviews;
create policy "Public can read verified reviews"
  on public.client_reviews for select
  to anon, authenticated
  using (verified = true);

drop policy if exists "Public can submit review" on public.client_reviews;
create policy "Public can submit review"
  on public.client_reviews for insert
  to anon, authenticated
  with check (char_length(trim(name)) >= 2 and char_length(trim(message)) >= 100);

drop policy if exists "Public can read active ads" on public.website_ads;
create policy "Public can read active ads"
  on public.website_ads for select
  to anon, authenticated
  using (active = true);

-- Public (anon): write-only intake for leads & alerts (SELECT/UPDATE/DELETE blocked!)
drop policy if exists "Public can submit lead" on public.crm_leads;
create policy "Public can submit lead"
  on public.crm_leads for insert
  to anon
  with check (true);

drop policy if exists "Public cannot read leads" on public.crm_leads;
create policy "Authenticated team/admin can manage leads"
  on public.crm_leads for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Public can insert team notification" on public.team_notifications;
create policy "Public can insert team notification"
  on public.team_notifications for insert
  to anon
  with check (true);

drop policy if exists "Authenticated team/admin can manage notifications" on public.team_notifications;
create policy "Authenticated team/admin can manage notifications"
  on public.team_notifications for all
  to authenticated
  using (true)
  with check (true);

-- Telemetry & Ads management restricted to authenticated operators
drop policy if exists "Authenticated team/admin can manage telemetry" on public.crm_telemetry;
create policy "Authenticated team/admin can manage telemetry"
  on public.crm_telemetry for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admin can manage ads" on public.website_ads;
create policy "Authenticated admin can manage ads"
  on public.website_ads for all
  to authenticated
  using (true)
  with check (true);
