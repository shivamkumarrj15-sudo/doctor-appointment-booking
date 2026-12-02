-- Optional Supabase Schema for Predator Private Admin, CRM, Ads & Reviews
create table if not exists public.crm_telemetry (
  id text primary key default 'global',
  total_visitors integer not null default 0,
  total_feedbacks integer not null default 0,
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
  auto_reward_percent smallint not null default 2,
  reward_status text not null default 'Auto-Credited 2%',
  verified boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.crm_leads (
  id text primary key,
  name text not null,
  email text,
  phone text,
  business_name text,
  source_subdomain text not null,
  selected_services text[] not null default '{}',
  selected_plan text,
  notes text,
  status text not null default 'New',
  auto_reply_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.website_ads (
  id text primary key,
  title text not null,
  description text not null,
  cta_label text not null,
  target_url text not null,
  placement text not null default 'mid-page',
  active boolean not null default false,
  impressions integer not null default 0,
  clicks integer not null default 0,
  created_at timestamptz not null default now()
);
