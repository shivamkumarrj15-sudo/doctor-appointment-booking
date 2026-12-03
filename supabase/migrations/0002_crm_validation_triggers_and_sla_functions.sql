-- ============================================================================
-- Predator Digital Systems — Migration 0002
-- Backend/Database Validation Triggers, Immutable Audit Trail,
-- Human SLA Enforcement, Business-Hours Calculator, and Follow-up Engine.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Role & Auth Helper Functions (Security Definer to avoid RLS recursion)
-- ----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid() and p.active = true
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.active = true
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select public.current_user_role() = 'ADMIN';
$$;

create or replace function public.is_manager_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select public.current_user_role() in ('ADMIN', 'SUPPORT_MANAGER');
$$;

create or replace function public.can_access_ticket(p_ticket_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.tickets t
    join public.profiles p on p.id = auth.uid() and p.active = true
    where t.id = p_ticket_id
      and (
        p.role in ('ADMIN', 'SUPPORT_MANAGER')
        or t.assigned_to = auth.uid()
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Prevent Privilege Self-Escalation on profiles (PART 15)
-- ----------------------------------------------------------------------------
create or replace function public.guard_profile_updates()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  jwt_role text;
begin
  new.updated_at := now();
  jwt_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role(), '');

  if jwt_role = 'service_role' or (coalesce(current_setting('request.jwt.claim.role', true), '') = '' and session_user in ('postgres', 'supabase_admin')) then
    return new;
  end if;

  if not public.is_admin() then
    if new.role is distinct from old.role or new.active is distinct from old.active or new.email is distinct from old.email then
      raise exception 'Unauthorized: only ADMIN may alter user roles, activation status, or account email.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_profile_updates on public.profiles;
create trigger trg_guard_profile_updates
  before update on public.profiles
  for each row execute function public.guard_profile_updates();

-- Sync normalized email/phone automatically on customers
create or replace function public.sync_customer_normalization()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.normalized_email := public.normalize_email(new.email);
  new.normalized_phone := public.normalize_phone(new.phone);
  if trim(coalesce(new.full_name, '')) = '' then
    new.full_name := 'Unknown Visitor';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_customer_normalization on public.customers;
create trigger trg_sync_customer_normalization
  before insert or update on public.customers
  for each row execute function public.sync_customer_normalization();

-- ----------------------------------------------------------------------------
-- 3. Immutable Audit Log Protection on ticket_events (PART 14 & PART 15)
-- ----------------------------------------------------------------------------
create or replace function public.block_audit_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'ticket_events is an append-only immutable audit log and cannot be modified or deleted.';
end;
$$;

drop trigger if exists trg_block_audit_mutation on public.ticket_events;
create trigger trg_block_audit_mutation
  before update or delete on public.ticket_events
  for each row execute function public.block_audit_mutation();

-- ----------------------------------------------------------------------------
-- 4. Support Team Accountability & Status Validation Trigger (PART 8)
-- ----------------------------------------------------------------------------
create or replace function public.enforce_ticket_accountability()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_missing text[] := '{}';
  v_settings public.sla_settings%rowtype;
  v_jwt_role text;
  v_user_role text;
begin
  new.updated_at := now();
  v_jwt_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role(), '');
  v_user_role := public.current_user_role();

  -- Enforce strict field-level authorization on UPDATE for non-service calls
  if tg_op = 'UPDATE'
     and v_jwt_role <> 'service_role'
     and not (coalesce(current_setting('request.jwt.claim.role', true), '') = '' and session_user in ('postgres', 'supabase_admin')) then
    if coalesce(v_user_role, '') = 'SUPPORT_AGENT' then
      if new.assigned_to is distinct from old.assigned_to then
        raise exception 'Unauthorized: SUPPORT_AGENT cannot reassign tickets.';
      end if;
      if new.created_at is distinct from old.created_at then
        raise exception 'Unauthorized: cannot tamper with ticket timestamps.';
      end if;
    end if;
    if coalesce(v_user_role, '') <> 'ADMIN' then
      if new.first_human_response_at is distinct from old.first_human_response_at
         and current_setting('app.internal_trigger', true) <> '1' then
        raise exception 'Unauthorized: first_human_response_at is system-controlled via verified replies.';
      end if;
    end if;
  end if;

  -- Compute initial SLA response_due_at at ticket creation
  if tg_op = 'INSERT' and new.response_due_at is null then
    select * into v_settings from public.sla_settings where id = 1;
    new.response_due_at := new.created_at + make_interval(mins => coalesce(v_settings.escalation_minutes, 240));
  end if;

  -- Check all 8 mandatory Part 8 support accountability fields
  if trim(coalesce(new.customer_requirement, '')) = '' then
    v_missing := array_append(v_missing, 'Customer Requirement');
  end if;
  if trim(coalesce(new.what_customer_asked, '')) = '' then
    v_missing := array_append(v_missing, 'What the Customer Asked');
  end if;
  if trim(coalesce(new.action_taken, '')) = '' then
    v_missing := array_append(v_missing, 'Action Taken');
  end if;
  if trim(coalesce(new.actual_response_provided, '')) = '' then
    v_missing := array_append(v_missing, 'Actual Response Provided');
  end if;
  if trim(coalesce(new.response_channel, '')) = '' then
    v_missing := array_append(v_missing, 'Communication Channel');
  end if;
  if trim(coalesce(new.customer_outcome, '')) = '' then
    v_missing := array_append(v_missing, 'Customer Outcome');
  end if;
  if trim(coalesce(new.next_action, '')) = '' then
    v_missing := array_append(v_missing, 'Next Action');
  end if;

  -- Conditional pending accountability checks
  if new.status in ('WAITING_FOR_CUSTOMER', 'WAITING_FOR_INTERNAL_TEAM') then
    if trim(coalesce(new.pending_reason, '')) = '' then
      v_missing := array_append(v_missing, 'Reason for Pending');
    end if;
    if trim(coalesce(new.pending_with_whom, '')) = '' then
      v_missing := array_append(v_missing, 'Pending With Whom');
    end if;
    if new.next_follow_up_at is null then
      v_missing := array_append(v_missing, 'Next Follow-Up Date');
    end if;
    if new.pending_responsible_user_id is null and new.assigned_to is null then
      v_missing := array_append(v_missing, 'Responsible Person');
    end if;
  end if;

  -- Conditional "Not Interested" reason
  if upper(trim(coalesce(new.customer_outcome, ''))) = 'NOT_INTERESTED'
     and trim(coalesce(new.not_interested_reason, '')) = '' then
    v_missing := array_append(v_missing, 'Not Interested Reason');
  end if;

  -- Conditional complaint resolution summary
  if new.is_complaint = true
     and new.status in ('RESOLVED', 'CLOSED')
     and trim(coalesce(new.resolution_summary, '')) = '' then
    v_missing := array_append(v_missing, 'Complaint Resolution Summary');
  end if;

  new.missing_fields := v_missing;

  -- Separate completeness_status cleanly from ticket workflow status
  if coalesce(array_length(v_missing, 1), 0) > 0 then
    new.completeness_status := 'INCOMPLETE';
  elsif new.completeness_status = 'INCOMPLETE' then
    new.completeness_status := 'COMPLETE';
  end if;

  -- HARD SERVER ENFORCEMENT: Never allow RESOLVED or CLOSED when incomplete!
  if new.status in ('RESOLVED', 'CLOSED') and coalesce(array_length(v_missing, 1), 0) > 0 then
    raise exception 'Validation Error: Ticket % cannot be marked % until mandatory accountability fields are complete: %',
      new.ticket_number, new.status, array_to_string(v_missing, ', ');
  end if;

  if new.status = 'RESOLVED' and new.resolution_at is null then
    new.resolution_at := now();
  elsif new.status = 'CLOSED' then
    if new.resolution_at is null then
      new.resolution_at := now();
    end if;
    if new.closed_at is null then
      new.closed_at := now();
    end if;
  elsif new.status = 'REOPENED' then
    new.closed_at := null;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_ticket_accountability on public.tickets;
create trigger trg_enforce_ticket_accountability
  before insert or update on public.tickets
  for each row execute function public.enforce_ticket_accountability();

-- Log assignment & status transitions automatically into append-only audit trail
create or replace function public.audit_ticket_changes()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_actor_id uuid;
  v_actor_label text;
begin
  v_actor_id := auth.uid();
  select coalesce(p.full_name || ' (' || p.role || ')', 'System')
  into v_actor_label
  from public.profiles p
  where p.id = v_actor_id;

  if v_actor_label is null then
    v_actor_label := 'System';
  end if;

  if tg_op = 'INSERT' then
    insert into public.ticket_events (ticket_id, customer_id, actor_user_id, actor_label, event_type, new_value, description)
    values (
      new.id,
      new.customer_id,
      v_actor_id,
      v_actor_label,
      'TICKET_CREATED',
      jsonb_build_object('status', new.status, 'priority', new.priority, 'channel', new.channel),
      'Ticket ' || new.ticket_number || ' created via ' || new.channel
    );
    return new;
  end if;

  if new.assigned_to is distinct from old.assigned_to then
    insert into public.ticket_assignments (ticket_id, assigned_to, assigned_by, previous_assignee)
    values (new.id, new.assigned_to, coalesce(new.assigned_by, v_actor_id), old.assigned_to);

    insert into public.ticket_events (ticket_id, customer_id, actor_user_id, actor_label, event_type, old_value, new_value, description)
    values (
      new.id,
      new.customer_id,
      v_actor_id,
      v_actor_label,
      'TICKET_ASSIGNED',
      jsonb_build_object('assigned_to', old.assigned_to),
      jsonb_build_object('assigned_to', new.assigned_to),
      'Ticket assignment updated'
    );
  end if;

  if new.status is distinct from old.status then
    insert into public.ticket_events (ticket_id, customer_id, actor_user_id, actor_label, event_type, old_value, new_value, description)
    values (
      new.id,
      new.customer_id,
      v_actor_id,
      v_actor_label,
      case
        when new.status = 'RESOLVED' then 'TICKET_RESOLVED'
        when new.status = 'REOPENED' then 'TICKET_REOPENED'
        else 'STATUS_CHANGED'
      end,
      jsonb_build_object('status', old.status),
      jsonb_build_object('status', new.status),
      'Status changed from ' || old.status || ' to ' || new.status
    );
  end if;

  if new.priority is distinct from old.priority then
    insert into public.ticket_events (ticket_id, customer_id, actor_user_id, actor_label, event_type, old_value, new_value, description)
    values (
      new.id,
      new.customer_id,
      v_actor_id,
      v_actor_label,
      'PRIORITY_CHANGED',
      jsonb_build_object('priority', old.priority),
      jsonb_build_object('priority', new.priority),
      'Priority changed from ' || old.priority || ' to ' || new.priority
    );
  end if;

  if new.admin_review_requested = true and old.admin_review_requested = false then
    insert into public.ticket_events (ticket_id, customer_id, actor_user_id, actor_label, event_type, new_value, description)
    values (
      new.id,
      new.customer_id,
      v_actor_id,
      v_actor_label,
      'ADMIN_UPDATE_REQUESTED',
      jsonb_build_object('missing_fields', new.missing_fields, 'note', new.admin_review_note),
      'Admin requested missing case details: ' || array_to_string(new.missing_fields, ', ')
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_audit_ticket_changes on public.tickets;
create trigger trg_audit_ticket_changes
  after insert or update on public.tickets
  for each row execute function public.audit_ticket_changes();

-- ----------------------------------------------------------------------------
-- 5. Message Sync Trigger: Stop Initial SLA ONLY on Verified Human Reply (PART 9 & 10)
-- ----------------------------------------------------------------------------
create or replace function public.sync_ticket_on_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid;
begin
  select customer_id into v_customer_id from public.tickets where id = new.ticket_id;

  -- Update customer's last_contact_at timestamp
  if v_customer_id is not null then
    update public.customers
    set last_contact_at = greatest(last_contact_at, new.created_at), updated_at = now()
    where id = v_customer_id;
  end if;

  if new.sender_type = 'CUSTOMER' and new.direction = 'INBOUND' then
    update public.tickets
    set
      last_activity_at = now(),
      unread_customer_reply = true,
      status = case when status = 'WAITING_FOR_CUSTOMER' then 'IN_PROGRESS' else status end
    where id = new.ticket_id;

    insert into public.ticket_events (ticket_id, customer_id, actor_label, event_type, new_value, description)
    values (
      new.ticket_id,
      v_customer_id,
      new.sender_identity,
      'CUSTOMER_REPLIED',
      jsonb_build_object('channel', new.channel, 'message_id', new.id),
      'Customer message received via ' || new.channel
    );

  elsif new.sender_type = 'AGENT'
    and new.direction = 'OUTBOUND'
    and new.is_automated = false
    and (
      new.delivery_status in ('ACCEPTED', 'SENT', 'DELIVERED', 'READ')
      or new.channel in ('PHONE', 'MANUAL')
    ) then
    -- ONLY a confirmed non-automated human reply counts toward SLA!
    perform set_config('app.internal_trigger', '1', true);
    update public.tickets
    set
      first_human_response_at = coalesce(first_human_response_at, now()),
      is_overdue = false,
      unread_customer_reply = false,
      last_activity_at = now(),
      status = case when status = 'NEW' then 'IN_PROGRESS' else status end
    where id = new.ticket_id;
    perform set_config('app.internal_trigger', '0', true);

    insert into public.ticket_events (ticket_id, customer_id, actor_user_id, actor_label, event_type, new_value, description)
    values (
      new.ticket_id,
      v_customer_id,
      new.sender_user_id,
      new.sender_identity,
      'TEAM_RESPONDED',
      jsonb_build_object('channel', new.channel, 'delivery_status', new.delivery_status),
      'Human agent response recorded (' || new.channel || ' / ' || new.delivery_status || ')'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_sync_ticket_on_message on public.ticket_messages;
create trigger trg_sync_ticket_on_message
  after insert or update of delivery_status on public.ticket_messages
  for each row execute function public.sync_ticket_on_message();

-- ----------------------------------------------------------------------------
-- 6. Configurable Elapsed vs Business-Hours SLA Minutes Calculator (PART 10)
-- ----------------------------------------------------------------------------
create or replace function public.calculate_sla_elapsed_minutes(
  p_start timestamptz,
  p_end timestamptz,
  p_timezone text,
  p_use_business_hours boolean,
  p_business_days integer[],
  p_start_hour integer,
  p_end_hour integer,
  p_holidays date[]
)
returns numeric
language plpgsql
stable
as $$
declare
  v_cur timestamptz;
  v_next timestamptz;
  v_local timestamp;
  v_dow integer;
  v_minutes numeric := 0;
  v_step_min numeric;
begin
  if p_end <= p_start then
    return 0;
  end if;

  if not p_use_business_hours then
    return extract(epoch from (p_end - p_start)) / 60.0;
  end if;

  -- Step cleanly in 5-minute increments for accurate business-hour + holiday calculation
  v_cur := p_start;
  while v_cur < p_end loop
    v_next := least(p_end, v_cur + interval '5 minutes');
    v_local := v_cur at time zone coalesce(nullif(p_timezone, ''), 'Asia/Kolkata');
    v_dow := extract(isodow from v_local)::integer; -- 1=Mon .. 7=Sun

    if v_dow = any(p_business_days)
       and not (v_local::date = any(coalesce(p_holidays, '{}'::date[])))
       and extract(hour from v_local) >= p_start_hour
       and extract(hour from v_local) < p_end_hour then
      v_step_min := extract(epoch from (v_next - v_cur)) / 60.0;
      v_minutes := v_minutes + v_step_min;
    end if;

    v_cur := v_next;
  end loop;

  return v_minutes;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. Backend SLA & Follow-Up Processor (PART 10 & PART 12)
-- ----------------------------------------------------------------------------
create or replace function public.process_sla_checks(p_now timestamptz default now())
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings public.sla_settings%rowtype;
  v_ticket record;
  v_fu record;
  v_elapsed_min numeric;
  v_rem_count integer := 0;
  v_esc_count integer := 0;
  v_fu_count integer := 0;
  v_admin_rec record;
  v_recipient_email text;
  v_idem text;
  v_inserted integer;
begin
  select * into v_settings from public.sla_settings where id = 1;

  -- Initial Human Response SLA applies ONLY to tickets awaiting initial human reply
  -- (Excludes RESOLVED, CLOSED, and WAITING_FOR_CUSTOMER)
  for v_ticket in
    select
      t.*,
      c.full_name as customer_name,
      c.email as customer_email,
      c.phone as customer_phone,
      p.full_name as agent_name,
      p.email as agent_email
    from public.tickets t
    join public.customers c on c.id = t.customer_id
    left join public.profiles p on p.id = t.assigned_to
    where t.first_human_response_at is null
      and t.status in ('NEW', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_FOR_INTERNAL_TEAM', 'ADMIN_REVIEW_REQUIRED', 'REOPENED')
  loop
    v_elapsed_min := public.calculate_sla_elapsed_minutes(
      v_ticket.created_at,
      p_now,
      v_settings.timezone,
      v_settings.use_business_hours,
      v_settings.business_days,
      v_settings.business_start_hour,
      v_settings.business_end_hour,
      v_settings.holidays
    );

    -- 3-Hour First Reminder (Default 180 min)
    if v_elapsed_min >= v_settings.first_reminder_minutes and v_ticket.reminder_3h_sent_at is null then
      v_idem := 'SLA_3H_' || v_ticket.id::text;
      insert into public.sla_events (ticket_id, sla_stage, idempotency_key, details)
      values (
        v_ticket.id,
        'REMINDER_3H',
        v_idem,
        jsonb_build_object('elapsed_minutes', round(v_elapsed_min, 1))
      )
      on conflict (idempotency_key) do nothing;

      get diagnostics v_inserted = row_count;
      if v_inserted > 0 then
        v_rem_count := v_rem_count + 1;

        update public.tickets
        set reminder_3h_sent_at = p_now
        where id = v_ticket.id;

        if v_ticket.assigned_to is not null then
          insert into public.notifications (recipient_user_id, ticket_id, notification_type, title, message)
          values (
            v_ticket.assigned_to,
            v_ticket.id,
            'SLA_REMINDER_3H',
            'Reminder Due: Ticket ' || v_ticket.ticket_number,
            'No human response after ' || round(v_elapsed_min) || ' minutes for customer ' || v_ticket.customer_name || '.'
          );
        end if;

        for v_admin_rec in
          select id from public.profiles where role in ('ADMIN', 'SUPPORT_MANAGER') and active = true
        loop
          insert into public.notifications (recipient_user_id, ticket_id, notification_type, title, message)
          values (
            v_admin_rec.id,
            v_ticket.id,
            'SLA_REMINDER_3H',
            '3h SLA Reminder: ' || v_ticket.ticket_number,
            'Awaiting initial human reply (' || round(v_elapsed_min) || 'm elapsed).'
          );
        end loop;

        v_recipient_email := coalesce(nullif(v_ticket.agent_email, ''), v_settings.support_email);
        insert into public.outbound_jobs (
          job_type, channel, ticket_id, recipient, payload, payload_reference, status, idempotency_key
        ) values (
          'SLA_REMINDER_EMAIL',
          'EMAIL',
          v_ticket.id,
          v_recipient_email,
          jsonb_build_object(
            'subject', 'Pending Customer Response — Ticket [' || v_ticket.ticket_number || ']',
            'ticket_number', v_ticket.ticket_number,
            'ticket_id', v_ticket.id,
            'customer_name', v_ticket.customer_name,
            'customer_email', coalesce(v_ticket.customer_email, 'Not Provided'),
            'original_inquiry', v_ticket.description,
            'assigned_person', coalesce(v_ticket.agent_name, 'Unassigned'),
            'received_at', v_ticket.created_at,
            'elapsed_minutes', round(v_elapsed_min),
            'status', v_ticket.status,
            'missing_fields', v_ticket.missing_fields,
            'cc_support', v_settings.support_email,
            'crm_base_url', v_settings.crm_base_url
          ),
          v_ticket.ticket_number,
          'QUEUED',
          v_idem || '_EMAIL'
        ) on conflict (idempotency_key) do nothing;

        insert into public.ticket_events (ticket_id, customer_id, actor_label, event_type, new_value, description)
        values (
          v_ticket.id,
          v_ticket.customer_id,
          'SLA Engine',
          'SLA_REMINDER_3H',
          jsonb_build_object('elapsed_minutes', round(v_elapsed_min)),
          'First response reminder generated after ' || round(v_elapsed_min) || ' minutes without human reply.'
        );
      end if;
    end if;

    -- 4-Hour Admin Escalation (Default 240 min)
    if v_elapsed_min >= v_settings.escalation_minutes and v_ticket.escalated_4h_at is null then
      v_idem := 'SLA_4H_' || v_ticket.id::text;
      insert into public.sla_events (ticket_id, sla_stage, idempotency_key, details)
      values (
        v_ticket.id,
        'ESCALATION_4H',
        v_idem,
        jsonb_build_object('elapsed_minutes', round(v_elapsed_min, 1))
      )
      on conflict (idempotency_key) do nothing;

      get diagnostics v_inserted = row_count;
      if v_inserted > 0 then
        v_esc_count := v_esc_count + 1;

        update public.tickets
        set escalated_4h_at = p_now, is_overdue = true
        where id = v_ticket.id;

        for v_admin_rec in
          select id from public.profiles where role in ('ADMIN', 'SUPPORT_MANAGER') and active = true
        loop
          insert into public.notifications (recipient_user_id, ticket_id, notification_type, title, message)
          values (
            v_admin_rec.id,
            v_ticket.id,
            'SLA_ESCALATION_4H',
            'OVERDUE ESCALATION: ' || v_ticket.ticket_number,
            'No human response after ' || round(v_elapsed_min) || 'm. Escalated to Admin.'
          );
        end loop;

        insert into public.outbound_jobs (
          job_type, channel, ticket_id, recipient, payload, payload_reference, status, idempotency_key
        ) values (
          'SLA_ESCALATION_EMAIL',
          'EMAIL',
          v_ticket.id,
          v_settings.admin_notification_email,
          jsonb_build_object(
            'subject', 'Pending Customer Response — Ticket [' || v_ticket.ticket_number || ']',
            'escalated', true,
            'ticket_number', v_ticket.ticket_number,
            'ticket_id', v_ticket.id,
            'customer_name', v_ticket.customer_name,
            'customer_email', coalesce(v_ticket.customer_email, 'Not Provided'),
            'original_inquiry', v_ticket.description,
            'assigned_person', coalesce(v_ticket.agent_name, 'Unassigned'),
            'received_at', v_ticket.created_at,
            'elapsed_minutes', round(v_elapsed_min),
            'status', v_ticket.status,
            'missing_fields', v_ticket.missing_fields,
            'extra_recipients', v_settings.escalation_recipients,
            'crm_base_url', v_settings.crm_base_url
          ),
          v_ticket.ticket_number,
          'QUEUED',
          v_idem || '_EMAIL'
        ) on conflict (idempotency_key) do nothing;

        insert into public.ticket_events (ticket_id, customer_id, actor_label, event_type, new_value, description)
        values (
          v_ticket.id,
          v_ticket.customer_id,
          'SLA Engine',
          'SLA_ESCALATED_OVERDUE',
          jsonb_build_object('elapsed_minutes', round(v_elapsed_min)),
          'Ticket marked OVERDUE and escalated to Admin after ' || round(v_elapsed_min) || ' minutes.'
        );
      end if;
    end if;
  end loop;

  -- Separate Follow-Up Timer Check (PART 10 & PART 12)
  for v_fu in
    select f.*, t.ticket_number, c.full_name as customer_name, p.email as agent_email
    from public.follow_ups f
    join public.tickets t on t.id = f.ticket_id
    join public.customers c on c.id = f.customer_id
    left join public.profiles p on p.id = f.assigned_to
    where f.status = 'PENDING'
      and f.scheduled_at <= p_now
      and f.reminder_sent_at is null
  loop
    v_idem := 'FOLLOW_UP_DUE_' || v_fu.id::text || '_' || to_char(v_fu.scheduled_at, 'YYYYMMDDHH24MI');
    insert into public.sla_events (ticket_id, follow_up_id, sla_stage, idempotency_key, details)
    values (
      v_fu.ticket_id,
      v_fu.id,
      'FOLLOW_UP_DUE',
      v_idem,
      jsonb_build_object('scheduled_at', v_fu.scheduled_at, 'reason', v_fu.reason)
    )
    on conflict (idempotency_key) do nothing;

    get diagnostics v_inserted = row_count;
    if v_inserted > 0 then
      v_fu_count := v_fu_count + 1;
      update public.follow_ups set reminder_sent_at = p_now, updated_at = p_now where id = v_fu.id;

      if v_fu.assigned_to is not null then
        insert into public.notifications (recipient_user_id, ticket_id, follow_up_id, notification_type, title, message)
        values (
          v_fu.assigned_to,
          v_fu.ticket_id,
          v_fu.id,
          'FOLLOW_UP_DUE',
          'Follow-Up Due: ' || v_fu.ticket_number,
          v_fu.customer_name || ' — ' || v_fu.next_action
        );
      end if;

      insert into public.outbound_jobs (
        job_type, channel, ticket_id, recipient, payload, payload_reference, status, idempotency_key
      ) values (
        'FOLLOW_UP_EMAIL',
        'EMAIL',
        v_fu.ticket_id,
        coalesce(nullif(v_fu.agent_email, ''), v_settings.support_email),
        jsonb_build_object(
          'subject', 'Follow-Up Due — Ticket [' || v_fu.ticket_number || ']',
          'ticket_number', v_fu.ticket_number,
          'customer_name', v_fu.customer_name,
          'reason', v_fu.reason,
          'next_action', v_fu.next_action,
          'scheduled_at', v_fu.scheduled_at
        ),
        v_fu.ticket_number,
        'QUEUED',
        v_idem || '_EMAIL'
      ) on conflict (idempotency_key) do nothing;
    end if;
  end loop;

  return jsonb_build_object(
    'reminders_3h', v_rem_count,
    'escalations_4h', v_esc_count,
    'follow_ups_due', v_fu_count,
    'checked_at', p_now
  );
end;
$$;
