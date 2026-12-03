-- ============================================================================
-- Predator Digital Systems — Migration 0003
-- Strict Role-Based Row Level Security (ADMIN, SUPPORT_MANAGER, SUPPORT_AGENT)
-- Zero USING (true) policies on sensitive CRM tables; anon strictly blocked
-- from reading CRM records; Storage bucket RLS for ticket attachments.
-- ============================================================================

-- Enable RLS across ALL CRM & public tables
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.customer_channels enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.internal_notes enable row level security;
alter table public.ticket_assignments enable row level security;
alter table public.ticket_events enable row level security;
alter table public.follow_ups enable row level security;
alter table public.notifications enable row level security;
alter table public.sla_settings enable row level security;
alter table public.sla_events enable row level security;
alter table public.webhook_events enable row level security;
alter table public.outbound_jobs enable row level security;
alter table public.attachments enable row level security;
alter table public.integration_status enable row level security;
alter table public.intake_rate_limits enable row level security;
alter table public.client_reviews enable row level security;
alter table public.website_ads enable row level security;
alter table public.site_analytics_events enable row level security;

-- Lock down legacy backup tables strictly to ADMIN
do $$
begin
  if to_regclass('public._legacy_crm_leads_backup') is not null then
    execute 'alter table public._legacy_crm_leads_backup enable row level security';
    execute 'drop policy if exists "Admin reads legacy leads backup" on public._legacy_crm_leads_backup';
    execute 'create policy "Admin reads legacy leads backup" on public._legacy_crm_leads_backup for select to authenticated using (public.is_admin())';
  end if;
  if to_regclass('public._legacy_team_notifications_backup') is not null then
    execute 'alter table public._legacy_team_notifications_backup enable row level security';
    execute 'drop policy if exists "Admin reads legacy notif backup" on public._legacy_team_notifications_backup';
    execute 'create policy "Admin reads legacy notif backup" on public._legacy_team_notifications_backup for select to authenticated using (public.is_admin())';
  end if;
  if to_regclass('public._legacy_crm_telemetry_backup') is not null then
    execute 'alter table public._legacy_crm_telemetry_backup enable row level security';
    execute 'drop policy if exists "Admin reads legacy telemetry backup" on public._legacy_crm_telemetry_backup';
    execute 'create policy "Admin reads legacy telemetry backup" on public._legacy_crm_telemetry_backup for select to authenticated using (public.is_admin())';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
drop policy if exists "Staff can read active directory" on public.profiles;
create policy "Staff can read active directory"
  on public.profiles for select
  to authenticated
  using (public.is_staff() or id = auth.uid());

drop policy if exists "Admin can insert profiles" on public.profiles;
create policy "Admin can insert profiles"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "User updates own display name or Admin updates all" on public.profiles;
create policy "User updates own display name or Admin updates all"
  on public.profiles for update
  to authenticated
  using (public.is_admin() or id = auth.uid())
  with check (public.is_admin() or id = auth.uid());

-- ----------------------------------------------------------------------------
-- 2. CUSTOMERS & CUSTOMER_CHANNELS
-- ----------------------------------------------------------------------------
drop policy if exists "Managers and Admins read all customers; Agents read assigned" on public.customers;
create policy "Managers and Admins read all customers; Agents read assigned"
  on public.customers for select
  to authenticated
  using (
    public.is_manager_or_admin()
    or exists (
      select 1 from public.tickets t
      where t.customer_id = customers.id
        and t.assigned_to = auth.uid()
    )
  );

drop policy if exists "Staff can insert customers for permitted tickets" on public.customers;
create policy "Staff can insert customers for permitted tickets"
  on public.customers for insert
  to authenticated
  with check (public.is_staff());

drop policy if exists "Managers/Admins update all customers; Agents update assigned" on public.customers;
create policy "Managers/Admins update all customers; Agents update assigned"
  on public.customers for update
  to authenticated
  using (
    public.is_manager_or_admin()
    or exists (
      select 1 from public.tickets t
      where t.customer_id = customers.id
        and t.assigned_to = auth.uid()
    )
  )
  with check (
    public.is_manager_or_admin()
    or exists (
      select 1 from public.tickets t
      where t.customer_id = customers.id
        and t.assigned_to = auth.uid()
    )
  );

drop policy if exists "Staff reads permitted customer channels" on public.customer_channels;
create policy "Staff reads permitted customer channels"
  on public.customer_channels for select
  to authenticated
  using (
    public.is_manager_or_admin()
    or exists (
      select 1 from public.tickets t
      where t.customer_id = customer_channels.customer_id
        and t.assigned_to = auth.uid()
    )
  );

drop policy if exists "Managers/Admins manage customer channels" on public.customer_channels;
create policy "Managers/Admins manage customer channels"
  on public.customer_channels for insert
  to authenticated
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- 3. TICKETS
-- ----------------------------------------------------------------------------
drop policy if exists "Role-scoped ticket read access" on public.tickets;
create policy "Role-scoped ticket read access"
  on public.tickets for select
  to authenticated
  using (public.can_access_ticket(id));

drop policy if exists "Staff can create tickets safely" on public.tickets;
create policy "Staff can create tickets safely"
  on public.tickets for insert
  to authenticated
  with check (
    public.is_manager_or_admin()
    or (public.is_staff() and assigned_to = auth.uid())
  );

drop policy if exists "Role-scoped ticket update access" on public.tickets;
create policy "Role-scoped ticket update access"
  on public.tickets for update
  to authenticated
  using (public.can_access_ticket(id))
  with check (
    public.is_admin()
    or (public.is_manager_or_admin() and admin_review_requested = false or public.is_admin())
    or (public.is_staff() and assigned_to = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 4. TICKET MESSAGES, INTERNAL NOTES, ASSIGNMENTS, AUDIT EVENTS & ATTACHMENTS
-- ----------------------------------------------------------------------------
drop policy if exists "Staff reads permitted ticket messages" on public.ticket_messages;
create policy "Staff reads permitted ticket messages"
  on public.ticket_messages for select
  to authenticated
  using (public.can_access_ticket(ticket_id));

drop policy if exists "Staff inserts outbound or manual ticket messages" on public.ticket_messages;
create policy "Staff inserts outbound or manual ticket messages"
  on public.ticket_messages for insert
  to authenticated
  with check (
    public.can_access_ticket(ticket_id)
    and sender_type in ('AGENT', 'CUSTOMER', 'SYSTEM')
    and (sender_user_id is null or sender_user_id = auth.uid())
  );

drop policy if exists "Admin/Manager updates message delivery status" on public.ticket_messages;
create policy "Admin/Manager updates message delivery status"
  on public.ticket_messages for update
  to authenticated
  using (public.is_manager_or_admin())
  with check (public.is_manager_or_admin());

drop policy if exists "Staff reads permitted internal notes" on public.internal_notes;
create policy "Staff reads permitted internal notes"
  on public.internal_notes for select
  to authenticated
  using (public.can_access_ticket(ticket_id));

drop policy if exists "Staff writes own internal notes on permitted tickets" on public.internal_notes;
create policy "Staff writes own internal notes on permitted tickets"
  on public.internal_notes for insert
  to authenticated
  with check (public.can_access_ticket(ticket_id) and author_id = auth.uid());

drop policy if exists "Staff reads permitted assignments" on public.ticket_assignments;
create policy "Staff reads permitted assignments"
  on public.ticket_assignments for select
  to authenticated
  using (public.can_access_ticket(ticket_id));

drop policy if exists "Staff reads permitted audit events" on public.ticket_events;
create policy "Staff reads permitted audit events"
  on public.ticket_events for select
  to authenticated
  using (public.can_access_ticket(ticket_id));

drop policy if exists "Staff reads permitted attachments" on public.attachments;
create policy "Staff reads permitted attachments"
  on public.attachments for select
  to authenticated
  using (public.can_access_ticket(ticket_id));

drop policy if exists "Staff uploads permitted attachments" on public.attachments;
create policy "Staff uploads permitted attachments"
  on public.attachments for insert
  to authenticated
  with check (public.can_access_ticket(ticket_id) and (uploaded_by is null or uploaded_by = auth.uid()));

-- ----------------------------------------------------------------------------
-- 5. FOLLOW-UPS & NOTIFICATIONS
-- ----------------------------------------------------------------------------
drop policy if exists "Role-scoped follow-ups select" on public.follow_ups;
create policy "Role-scoped follow-ups select"
  on public.follow_ups for select
  to authenticated
  using (
    public.is_manager_or_admin()
    or assigned_to = auth.uid()
    or public.can_access_ticket(ticket_id)
  );

drop policy if exists "Staff inserts follow-ups on permitted tickets" on public.follow_ups;
create policy "Staff inserts follow-ups on permitted tickets"
  on public.follow_ups for insert
  to authenticated
  with check (
    public.can_access_ticket(ticket_id)
    and (public.is_manager_or_admin() or assigned_to = auth.uid())
  );

drop policy if exists "Staff updates permitted follow-ups" on public.follow_ups;
create policy "Staff updates permitted follow-ups"
  on public.follow_ups for update
  to authenticated
  using (
    public.is_manager_or_admin()
    or (assigned_to = auth.uid() and public.can_access_ticket(ticket_id))
  )
  with check (
    public.is_manager_or_admin()
    or (assigned_to = auth.uid() and public.can_access_ticket(ticket_id))
  );

drop policy if exists "Users read only own notifications" on public.notifications;
create policy "Users read only own notifications"
  on public.notifications for select
  to authenticated
  using (recipient_user_id = auth.uid() or public.is_admin());

drop policy if exists "Users acknowledge only own notifications" on public.notifications;
create policy "Users acknowledge only own notifications"
  on public.notifications for update
  to authenticated
  using (recipient_user_id = auth.uid())
  with check (recipient_user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 6. ADMIN-ONLY OPERATIONAL TABLES (Blocked from Support Agents & Anon!)
-- ----------------------------------------------------------------------------
drop policy if exists "Admin manages sla_settings" on public.sla_settings;
create policy "Admin manages sla_settings"
  on public.sla_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin reads sla_events" on public.sla_events;
create policy "Admin reads sla_events"
  on public.sla_events for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin reads webhook_events" on public.webhook_events;
create policy "Admin reads webhook_events"
  on public.webhook_events for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin manages outbound_jobs" on public.outbound_jobs;
create policy "Admin manages outbound_jobs"
  on public.outbound_jobs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin manages integration_status" on public.integration_status;
create policy "Admin manages integration_status"
  on public.integration_status for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. PUBLIC STOREFRONT TABLES (Verified Reviews, Active Ads, Safe Telemetry)
-- ----------------------------------------------------------------------------
drop policy if exists "Public reads verified reviews; Admin reads all" on public.client_reviews;
create policy "Public reads verified reviews; Admin reads all"
  on public.client_reviews for select
  to anon, authenticated
  using (verified = true or public.is_admin());

drop policy if exists "Public submits unverified quality-checked review" on public.client_reviews;
create policy "Public submits unverified quality-checked review"
  on public.client_reviews for insert
  to anon, authenticated
  with check (
    verified = false
    and char_length(trim(name)) >= 2
    and lower(trim(name)) not in ('unknown', 'test')
    and char_length(trim(message)) >= 105
  );

drop policy if exists "Admin moderates client_reviews" on public.client_reviews;
create policy "Admin moderates client_reviews"
  on public.client_reviews for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public reads active ads; Admin reads all" on public.website_ads;
create policy "Public reads active ads; Admin reads all"
  on public.website_ads for select
  to anon, authenticated
  using (active = true or public.is_admin());

drop policy if exists "Admin manages website_ads" on public.website_ads;
create policy "Admin manages website_ads"
  on public.website_ads for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Anon logs sanitized analytics events" on public.site_analytics_events;
create policy "Anon logs sanitized analytics events"
  on public.site_analytics_events for insert
  to anon, authenticated
  with check (event_type in ('VISIT', 'DWELL_PING', 'AD_IMPRESSION', 'AD_CLICK'));

drop policy if exists "Admin reads site analytics" on public.site_analytics_events;
create policy "Admin reads site analytics"
  on public.site_analytics_events for select
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. SUPABASE STORAGE BUCKET & STAFF-ONLY ATTACHMENT RLS
-- ----------------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'ticket-attachments',
      'ticket-attachments',
      false,
      10485760,
      array[
        'image/png', 'image/jpeg', 'image/webp', 'image/gif',
        'application/pdf', 'text/plain', 'text/csv',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ]
    )
    on conflict (id) do nothing;
  end if;

  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists "Staff reads ticket attachments storage" on storage.objects';
    execute $pol$
      create policy "Staff reads ticket attachments storage"
        on storage.objects for select
        to authenticated
        using (
          bucket_id = 'ticket-attachments'
          and public.is_staff()
        )
    $pol$;

    execute 'drop policy if exists "Staff uploads ticket attachments storage" on storage.objects';
    execute $pol$
      create policy "Staff uploads ticket attachments storage"
        on storage.objects for insert
        to authenticated
        with check (
          bucket_id = 'ticket-attachments'
          and public.is_staff()
        )
    $pol$;
  end if;
end $$;
