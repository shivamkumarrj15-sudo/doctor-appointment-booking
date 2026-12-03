-- ============================================================================
-- Predator Digital Systems — Migration 0001
-- Preserve existing legacy data, establish sequences, core CRM schema,
-- normalized customer/ticket/conversation/audit/SLA/webhook/outbox tables.
-- ============================================================================

do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pgcrypto') then
    create extension if not exists pgcrypto;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. Preserve Legacy Prototype Tables (PART 16 — zero blind data loss)
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.crm_leads') is not null and to_regclass('public._legacy_crm_leads_backup') is null then
    execute 'create table public._legacy_crm_leads_backup as select * from public.crm_leads';
  end if;
  if to_regclass('public.team_notifications') is not null and to_regclass('public._legacy_team_notifications_backup') is null then
    execute 'create table public._legacy_team_notifications_backup as select * from public.team_notifications';
  end if;
  if to_regclass('public.crm_telemetry') is not null and to_regclass('public._legacy_crm_telemetry_backup') is null then
    execute 'create table public._legacy_crm_telemetry_backup as select * from public.crm_telemetry';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 2. Unique Sequences & Human-Readable Reference Generators
-- ----------------------------------------------------------------------------
create sequence if not exists public.customer_ref_seq start with 1001 increment by 1;
create sequence if not exists public.ticket_num_seq start with 1001 increment by 1;

create or replace function public.next_customer_reference()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  seq_val bigint;
begin
  seq_val := nextval('public.customer_ref_seq');
  return 'CUST-' || lpad(seq_val::text, 5, '0');
end;
$$;

create or replace function public.next_ticket_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  seq_val bigint;
  yr text;
begin
  seq_val := nextval('public.ticket_num_seq');
  yr := to_char(now() at time zone 'Asia/Kolkata', 'YYYY');
  return 'PRD-' || yr || '-' || lpad(seq_val::text, 5, '0');
end;
$$;

create or replace function public.normalize_email(raw text)
returns text
language sql
immutable
as $$
  select nullif(lower(trim(coalesce(raw, ''))), '');
$$;

create or replace function public.normalize_phone(raw text)
returns text
language sql
immutable
as $$
  select nullif(regexp_replace(coalesce(raw, ''), '[^0-9]', '', 'g'), '');
$$;

-- ----------------------------------------------------------------------------
-- 3. Staff Profiles linked cleanly to Supabase Auth (PART 4 & PART 15)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'SUPPORT_AGENT'
    check (role in ('ADMIN', 'SUPPORT_MANAGER', 'SUPPORT_AGENT')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role_active on public.profiles(role, active);

-- ----------------------------------------------------------------------------
-- 4. Customers & External Channel Identities (PART 4 & PART 6)
-- ----------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  customer_reference text not null unique default public.next_customer_reference(),
  full_name text not null default 'Unknown Visitor',
  email text,
  normalized_email text,
  phone text,
  normalized_phone text,
  company_name text not null default '',
  first_contact_at timestamptz not null default now(),
  last_contact_at timestamptz not null default now(),
  lead_source text not null default 'website',
  customer_status text not null default 'ACTIVE'
    check (customer_status in ('ACTIVE', 'VIP', 'INACTIVE', 'BLOCKED')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_customers_normalized_email
  on public.customers(normalized_email)
  where normalized_email is not null and length(normalized_email) > 3;

create unique index if not exists uq_customers_normalized_phone
  on public.customers(normalized_phone)
  where normalized_phone is not null and length(normalized_phone) >= 7;

create index if not exists idx_customers_last_contact on public.customers(last_contact_at desc);

create table if not exists public.customer_channels (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  channel_type text not null
    check (channel_type in ('EMAIL', 'WHATSAPP_PHONE', 'WHATSAPP_BSUID', 'PHONE', 'OTHER')),
  external_identity text not null,
  normalized_identity text not null,
  display_label text not null default '',
  verified boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint uq_customer_channels_identity unique (channel_type, normalized_identity)
);

create index if not exists idx_customer_channels_customer on public.customer_channels(customer_id);

-- ----------------------------------------------------------------------------
-- 5. Tickets (Unified Inquiry, Complaint, Support Accountability & SLA State)
-- ----------------------------------------------------------------------------
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique default public.next_ticket_number(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  subject text not null,
  description text not null default '',
  channel text not null
    check (channel in ('WEBSITE_EMAIL', 'WEBSITE_WHATSAPP', 'EMAIL', 'WHATSAPP', 'PHONE', 'MANUAL')),
  category text not null default 'General Inquiry',
  inquiry_type text not null default 'Inquiry',
  selected_services text[] not null default '{}',
  selected_plan text,
  requirements text[] not null default '{}',
  is_complaint boolean not null default false,
  priority text not null default 'MEDIUM'
    check (priority in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  status text not null default 'NEW'
    check (status in (
      'NEW',
      'ASSIGNED',
      'IN_PROGRESS',
      'WAITING_FOR_CUSTOMER',
      'WAITING_FOR_INTERNAL_TEAM',
      'ADMIN_REVIEW_REQUIRED',
      'RESOLVED',
      'CLOSED',
      'REOPENED'
    )),
  completeness_status text not null default 'INCOMPLETE'
    check (completeness_status in ('INCOMPLETE', 'READY_FOR_REVIEW', 'COMPLETE')),
  assigned_to uuid references public.profiles(id) on delete set null,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  response_due_at timestamptz,
  first_human_response_at timestamptz,
  reminder_3h_sent_at timestamptz,
  escalated_4h_at timestamptz,
  is_overdue boolean not null default false,
  resolution_at timestamptz,
  closed_at timestamptz,
  next_follow_up_at timestamptz,
  unread_customer_reply boolean not null default false,
  time_spent_on_site_sec integer not null default 0,
  privacy_consent_at timestamptz,
  submission_metadata jsonb not null default '{}'::jsonb,

  -- External Thread Matchers
  email_thread_id text,
  whatsapp_conversation_id text,
  source_legacy_id text unique,

  -- Mandatory Support Accountability Fields (PART 8)
  customer_requirement text not null default '',
  what_customer_asked text not null default '',
  action_taken text not null default '',
  actual_response_provided text not null default '',
  response_channel text not null default '',
  customer_outcome text not null default '',
  next_action text not null default '',
  customer_feedback text not null default '',
  quotation_shared text not null default '',
  pending_reason text not null default '',
  pending_with_whom text not null default '',
  pending_responsible_user_id uuid references public.profiles(id) on delete set null,
  not_interested_reason text not null default '',
  resolution_summary text not null default '',
  admin_review_requested boolean not null default false,
  admin_review_note text not null default '',
  missing_fields text[] not null default '{}',
  last_updated_by uuid references public.profiles(id) on delete set null
);

create index if not exists idx_tickets_customer on public.tickets(customer_id);
create index if not exists idx_tickets_status on public.tickets(status);
create index if not exists idx_tickets_assigned_to on public.tickets(assigned_to);
create index if not exists idx_tickets_completeness on public.tickets(completeness_status);
create index if not exists idx_tickets_overdue on public.tickets(is_overdue) where is_overdue = true;
create index if not exists idx_tickets_email_thread on public.tickets(email_thread_id) where email_thread_id is not null;
create index if not exists idx_tickets_wa_thread on public.tickets(whatsapp_conversation_id) where whatsapp_conversation_id is not null;
create index if not exists idx_tickets_last_activity on public.tickets(last_activity_at desc);

-- ----------------------------------------------------------------------------
-- 6. Ticket Conversations, Internal Notes, Assignments & Immutable Audit Trail
-- ----------------------------------------------------------------------------
create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  sender_type text not null
    check (sender_type in ('CUSTOMER', 'AGENT', 'SYSTEM', 'AUTOMATION')),
  sender_user_id uuid references public.profiles(id) on delete set null,
  sender_identity text not null,
  direction text not null
    check (direction in ('INBOUND', 'OUTBOUND', 'INTERNAL')),
  channel text not null,
  subject text,
  message_body text not null,
  provider text,
  provider_message_id text,
  provider_thread_id text,
  delivery_status text not null default 'RECEIVED'
    check (delivery_status in ('RECEIVED', 'QUEUED', 'SENDING', 'ACCEPTED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'BOUNCED')),
  delivery_error text,
  is_automated boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  delivered_at timestamptz
);

create unique index if not exists uq_ticket_messages_provider_msg
  on public.ticket_messages(provider, provider_message_id)
  where provider is not null and provider_message_id is not null;

create index if not exists idx_ticket_messages_ticket on public.ticket_messages(ticket_id, created_at asc);

create table if not exists public.internal_notes (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_internal_notes_ticket on public.internal_notes(ticket_id, created_at desc);

create table if not exists public.ticket_assignments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete set null,
  assigned_by uuid references public.profiles(id) on delete set null,
  previous_assignee uuid references public.profiles(id) on delete set null,
  reason text not null default '',
  assigned_at timestamptz not null default now()
);

create index if not exists idx_ticket_assignments_ticket on public.ticket_assignments(ticket_id, assigned_at desc);

create table if not exists public.ticket_events (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  actor_user_id uuid references public.profiles(id) on delete set null,
  actor_label text not null default 'System',
  event_type text not null,
  old_value jsonb,
  new_value jsonb,
  description text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ticket_events_ticket on public.ticket_events(ticket_id, created_at desc);
create index if not exists idx_ticket_events_customer on public.ticket_events(customer_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 7. Follow-Ups, Notifications, SLA Config & Idempotent SLA Events
-- ----------------------------------------------------------------------------
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  reason text not null,
  channel text not null default 'EMAIL',
  previous_interaction text not null default '',
  next_action text not null,
  scheduled_at timestamptz not null,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'COMPLETED', 'CANCELLED', 'RESCHEDULED')),
  completed_at timestamptz,
  completed_by uuid references public.profiles(id) on delete set null,
  reminder_sent_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_follow_ups_schedule on public.follow_ups(status, scheduled_at asc);
create index if not exists idx_follow_ups_assigned on public.follow_ups(assigned_to, status);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.profiles(id) on delete cascade,
  ticket_id uuid references public.tickets(id) on delete cascade,
  follow_up_id uuid references public.follow_ups(id) on delete cascade,
  notification_type text not null,
  title text not null,
  message text not null,
  read_status boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications(recipient_user_id, read_status, created_at desc);

create table if not exists public.sla_settings (
  id integer primary key default 1 check (id = 1),
  first_reminder_minutes integer not null default 180 check (first_reminder_minutes >= 1),
  escalation_minutes integer not null default 240 check (escalation_minutes > first_reminder_minutes),
  support_email text not null default 'support@predator.qzz.io',
  admin_notification_email text not null default 'admin@predator.qzz.io',
  escalation_recipients text[] not null default '{}',
  timezone text not null default 'Asia/Kolkata',
  use_business_hours boolean not null default false,
  business_days integer[] not null default '{1,2,3,4,5,6}',
  business_start_hour integer not null default 9 check (business_start_hour between 0 and 23),
  business_end_hour integer not null default 19 check (business_end_hour between 1 and 24),
  holidays date[] not null default '{}',
  crm_base_url text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.sla_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.sla_events (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid references public.tickets(id) on delete cascade,
  follow_up_id uuid references public.follow_ups(id) on delete cascade,
  sla_stage text not null check (sla_stage in ('REMINDER_3H', 'ESCALATION_4H', 'FOLLOW_UP_DUE')),
  idempotency_key text not null unique,
  details jsonb not null default '{}'::jsonb,
  triggered_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. Webhook Deduplication, Outbox Jobs, Attachments & Integration Health
-- ----------------------------------------------------------------------------
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_event_id text not null,
  event_type text not null,
  signature_verified boolean not null default false,
  payload_hash text not null default '',
  raw_payload jsonb not null default '{}'::jsonb,
  processing_status text not null default 'RECEIVED'
    check (processing_status in ('RECEIVED', 'PROCESSED', 'DUPLICATE', 'FAILED')),
  error_message text,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint uq_webhook_events_provider_id unique (provider, external_event_id)
);

create index if not exists idx_webhook_events_status on public.webhook_events(provider, processing_status, created_at desc);

create table if not exists public.outbound_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null
    check (job_type in ('AUTO_ACK_EMAIL', 'SUPPORT_EMAIL', 'SLA_REMINDER_EMAIL', 'SLA_ESCALATION_EMAIL', 'FOLLOW_UP_EMAIL', 'WHATSAPP_MESSAGE')),
  channel text not null,
  ticket_id uuid references public.tickets(id) on delete set null,
  message_id uuid references public.ticket_messages(id) on delete set null,
  recipient text not null,
  payload jsonb not null default '{}'::jsonb,
  payload_reference text not null default '',
  status text not null default 'QUEUED'
    check (status in ('QUEUED', 'SENDING', 'ACCEPTED', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED', 'DEAD_LETTER')),
  attempt_count integer not null default 0,
  max_attempts integer not null default 5,
  next_attempt_at timestamptz not null default now(),
  last_error text,
  provider_message_id text,
  idempotency_key text not null unique,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_outbound_jobs_queue on public.outbound_jobs(status, next_attempt_at asc);
create index if not exists idx_outbound_jobs_ticket on public.outbound_jobs(ticket_id);

create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  message_id uuid references public.ticket_messages(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  storage_bucket text not null default 'ticket-attachments',
  storage_path text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.integration_status (
  integration_key text primary key
    check (integration_key in ('supabase', 'support_email', 'admin_email', 'whatsapp_business', 'scheduler_cron', 'webhooks')),
  display_name text not null,
  connected boolean not null default false,
  provider_name text not null default 'Not Configured',
  config_completeness integer not null default 0 check (config_completeness between 0 and 100),
  last_event_at timestamptz,
  last_sync_at timestamptz,
  last_error text,
  details jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.integration_status (integration_key, display_name, connected, provider_name, config_completeness, details)
values
  ('supabase', 'Supabase PostgreSQL & Auth', true, 'Supabase', 100, '{"note": "Schema active"}'::jsonb),
  ('support_email', 'Customer Support Email', false, 'Not Configured', 0, '{"supported": ["Resend", "Gmail API + Pub/Sub", "SMTP"]}'::jsonb),
  ('admin_email', 'Admin Notification Email', false, 'Not Configured', 0, '{"supported": ["Resend", "Gmail API", "SMTP"]}'::jsonb),
  ('whatsapp_business', 'WhatsApp Business Platform', false, 'Meta Cloud API (Not Connected)', 0, '{"requires": ["WHATSAPP_ACCESS_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_VERIFY_TOKEN", "WHATSAPP_APP_SECRET"]}'::jsonb),
  ('scheduler_cron', 'SLA & Follow-up Automation', false, 'Supabase Cron / Worker', 0, '{"schedule": "*/5 * * * *"}'::jsonb),
  ('webhooks', 'Inbound Webhook Processor', false, 'Edge Functions', 0, '{"endpoints": ["email-webhook-sync", "whatsapp-webhook"]}'::jsonb)
on conflict (integration_key) do nothing;

create table if not exists public.intake_rate_limits (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_intake_rate_limits_lookup on public.intake_rate_limits(ip_hash, created_at desc);

-- ----------------------------------------------------------------------------
-- 9. Public Storefront Verified Reviews, Ads & Site Telemetry
-- ----------------------------------------------------------------------------
create table if not exists public.client_reviews (
  id text primary key,
  name text not null,
  role text not null default 'Client',
  rating smallint not null check (rating between 1 and 5),
  recommend boolean not null default true,
  service_tag text not null default 'Digital Services',
  message text not null,
  time_spent_on_site_sec integer not null default 0,
  auto_reward_percent smallint not null default 2,
  reward_status text not null default 'Auto-Credited 2%',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.website_ads (
  id text primary key,
  ad_type text not null default 'photo' check (ad_type in ('photo', 'video')),
  placement text not null default 'front' check (placement in ('front', 'bottom')),
  show_one_minute_popup boolean not null default true,
  ad_topic text,
  business_details text,
  generated_by_ai boolean not null default false,
  headline_text text not null,
  overlay_text text not null,
  cta_label text not null default 'Explore Promotion',
  target_url text not null default '#services',
  image_data_url text,
  video_url text,
  video_duration_sec integer not null default 8 check (video_duration_sec between 5 and 10),
  active boolean not null default false,
  impressions integer not null default 0,
  clicks integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.site_analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('VISIT', 'DWELL_PING', 'AD_IMPRESSION', 'AD_CLICK')),
  session_id text not null,
  subdomain text not null default 'main',
  dwell_sec integer not null default 0,
  ad_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_site_analytics_created on public.site_analytics_events(event_type, created_at desc);

-- Add FK on outbound_jobs if needed cleanly already present.
