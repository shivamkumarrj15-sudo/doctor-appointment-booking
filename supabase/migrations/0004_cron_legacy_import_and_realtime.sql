-- ============================================================================
-- Predator Digital Systems — Migration 0004
-- Customer Master History Helper, Legacy Import RPC, Site Event RPCs,
-- Supabase Realtime Publication, and Conditional pg_cron SLA Schedule.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Safe Atomic Ad Counter & Public Aggregate Storefront Metrics
-- ----------------------------------------------------------------------------
create or replace function public.increment_ad_metric(p_ad_id text, p_kind text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_kind = 'impression' then
    update public.website_ads set impressions = impressions + 1 where id = p_ad_id and active = true;
  elsif p_kind = 'click' then
    update public.website_ads set clicks = clicks + 1 where id = p_ad_id and active = true;
  end if;
end;
$$;

grant execute on function public.increment_ad_metric(text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Admin-Only Request Update Helper (creates audit event + notification)
-- ----------------------------------------------------------------------------
create or replace function public.admin_request_ticket_update(
  p_ticket_id uuid,
  p_note text default 'Please complete missing accountability details.'
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_ticket public.tickets%rowtype;
begin
  if not public.is_manager_or_admin() then
    raise exception 'Unauthorized: ADMIN or SUPPORT_MANAGER role required.';
  end if;

  update public.tickets
  set
    admin_review_requested = true,
    admin_review_note = coalesce(nullif(trim(p_note), ''), 'Please complete missing details.'),
    status = case
      when completeness_status = 'INCOMPLETE' then 'ADMIN_REVIEW_REQUIRED'
      else status
    end
  where id = p_ticket_id
  returning * into v_ticket;

  if v_ticket.id is null then
    raise exception 'Ticket not found.';
  end if;

  if v_ticket.assigned_to is not null then
    insert into public.notifications (recipient_user_id, ticket_id, notification_type, title, message)
    values (
      v_ticket.assigned_to,
      v_ticket.id,
      'ADMIN_UPDATE_REQUESTED',
      'Update Requested: ' || v_ticket.ticket_number,
      v_ticket.admin_review_note || ' Missing: ' || coalesce(array_to_string(v_ticket.missing_fields, ', '), 'See ticket')
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'ticket_id', v_ticket.id,
    'ticket_number', v_ticket.ticket_number,
    'missing_fields', v_ticket.missing_fields
  );
end;
$$;

grant execute on function public.admin_request_ticket_update(uuid, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 3. Admin-Only Idempotent Legacy Record Importer (PART 16 Backup & Recovery)
-- ----------------------------------------------------------------------------
create or replace function public.import_legacy_crm_record(
  p_legacy_id text,
  p_name text,
  p_email text,
  p_phone text,
  p_channel text,
  p_is_complaint boolean,
  p_requirement text,
  p_solution text,
  p_status text,
  p_created_at timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_norm_email text;
  v_norm_phone text;
  v_customer_id uuid;
  v_ticket_id uuid;
  v_ticket_num text;
  v_mapped_channel text;
  v_mapped_status text;
  v_clean_legacy text;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: only ADMIN can import legacy records.';
  end if;

  v_clean_legacy := nullif(trim(coalesce(p_legacy_id, '')), '');
  if v_clean_legacy is not null and exists (
    select 1 from public.tickets where source_legacy_id = v_clean_legacy
  ) then
    return jsonb_build_object('status', 'duplicate', 'legacy_id', v_clean_legacy);
  end if;

  v_norm_email := public.normalize_email(p_email);
  v_norm_phone := public.normalize_phone(p_phone);

  if v_norm_email is not null then
    select id into v_customer_id from public.customers where normalized_email = v_norm_email limit 1;
  end if;
  if v_customer_id is null and v_norm_phone is not null and length(v_norm_phone) >= 7 then
    select id into v_customer_id from public.customers where normalized_phone = v_norm_phone limit 1;
  end if;

  if v_customer_id is null then
    insert into public.customers (full_name, email, phone, lead_source, first_contact_at, last_contact_at)
    values (
      coalesce(nullif(trim(p_name), ''), 'Unknown Legacy Contact'),
      nullif(trim(coalesce(p_email, '')), ''),
      nullif(trim(coalesce(p_phone, '')), ''),
      'legacy_import',
      coalesce(p_created_at, now()),
      coalesce(p_created_at, now())
    )
    returning id into v_customer_id;

    if v_norm_email is not null then
      insert into public.customer_channels (customer_id, channel_type, external_identity, normalized_identity, display_label)
      values (v_customer_id, 'EMAIL', trim(p_email), v_norm_email, 'Legacy Imported Email')
      on conflict (channel_type, normalized_identity) do nothing;
    end if;
    if v_norm_phone is not null and length(v_norm_phone) >= 7 then
      insert into public.customer_channels (customer_id, channel_type, external_identity, normalized_identity, display_label)
      values (v_customer_id, 'PHONE', trim(p_phone), v_norm_phone, 'Legacy Imported Phone')
      on conflict (channel_type, normalized_identity) do nothing;
    end if;
  end if;

  v_mapped_channel := case
    when upper(coalesce(p_channel, '')) like '%WHATSAPP%' then 'WEBSITE_WHATSAPP'
    when upper(coalesce(p_channel, '')) like '%PHONE%' then 'PHONE'
    else 'WEBSITE_EMAIL'
  end;

  v_mapped_status := case
    when upper(coalesce(p_status, '')) = 'RESOLVED' and trim(coalesce(p_solution, '')) <> '' then 'RESOLVED'
    when upper(coalesce(p_status, '')) = 'PARTIAL INFO' then 'ADMIN_REVIEW_REQUIRED'
    else 'NEW'
  end;

  -- If importing a resolved legacy ticket with missing fields, preserve honestly as ADMIN_REVIEW_REQUIRED instead of faking complete
  if v_mapped_status = 'RESOLVED' and trim(coalesce(p_requirement, '')) = '' then
    v_mapped_status := 'ADMIN_REVIEW_REQUIRED';
  end if;

  insert into public.tickets (
    customer_id,
    subject,
    description,
    channel,
    category,
    is_complaint,
    status,
    created_at,
    source_legacy_id,
    customer_requirement,
    what_customer_asked,
    action_taken,
    actual_response_provided,
    response_channel,
    customer_outcome,
    next_action,
    resolution_summary
  ) values (
    v_customer_id,
    left(coalesce(nullif(trim(p_requirement), ''), 'Legacy CRM Inquiry ' || coalesce(v_clean_legacy, '')), 140),
    coalesce(nullif(trim(p_requirement), ''), 'Imported legacy inquiry'),
    v_mapped_channel,
    case when coalesce(p_is_complaint, false) then 'Support Complaint' else 'Legacy Migration' end,
    coalesce(p_is_complaint, false),
    case when v_mapped_status = 'RESOLVED' then 'NEW' else v_mapped_status end,
    coalesce(p_created_at, now()),
    v_clean_legacy,
    coalesce(trim(p_requirement), ''),
    coalesce(trim(p_requirement), ''),
    case when trim(coalesce(p_solution, '')) <> '' then 'Legacy team handling logged' else '' end,
    coalesce(trim(p_solution), ''),
    v_mapped_channel,
    case when v_mapped_status = 'RESOLVED' then 'RESOLVED_SATISFIED' else '' end,
    case when v_mapped_status = 'RESOLVED' then 'Closed via legacy migration' else '' end,
    case when coalesce(p_is_complaint, false) then coalesce(trim(p_solution), '') else '' end
  )
  returning id, ticket_number into v_ticket_id, v_ticket_num;

  -- Now promote cleanly if legacy ticket had full required fields
  if v_mapped_status = 'RESOLVED' then
    update public.tickets set status = 'RESOLVED' where id = v_ticket_id;
  end if;

  insert into public.ticket_messages (
    ticket_id, sender_type, sender_identity, direction, channel, message_body, delivery_status, created_at
  ) values (
    v_ticket_id,
    'CUSTOMER',
    coalesce(nullif(trim(p_email), ''), nullif(trim(p_name), ''), 'Unknown Visitor'),
    'INBOUND',
    v_mapped_channel,
    coalesce(nullif(trim(p_requirement), ''), 'Imported legacy inquiry'),
    'RECEIVED',
    coalesce(p_created_at, now())
  );

  if trim(coalesce(p_solution, '')) <> '' then
    insert into public.ticket_messages (
      ticket_id, sender_type, sender_identity, direction, channel, message_body, delivery_status, created_at
    ) values (
      v_ticket_id,
      'SYSTEM',
      'Legacy Import',
      'OUTBOUND',
      'MANUAL',
      trim(p_solution),
      'SENT',
      coalesce(p_created_at, now())
    );
  end if;

  return jsonb_build_object(
    'status', 'imported',
    'customer_id', v_customer_id,
    'ticket_id', v_ticket_id,
    'ticket_number', v_ticket_num
  );
end;
$$;

grant execute on function public.import_legacy_crm_record(text, text, text, text, text, boolean, text, text, text, timestamptz) to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Enable Realtime Publication safely
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.tickets;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.ticket_messages;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.internal_notes;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.follow_ups;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.notifications;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.outbound_jobs;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.integration_status;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 5. Optional pg_cron Schedule (runs SLA checks every 5 minutes in Postgres)
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    begin
      create extension if not exists pg_cron;
      if not exists (select 1 from cron.job where jobname = 'predator-sla-checks') then
        perform cron.schedule(
          'predator-sla-checks',
          '*/5 * * * *',
          'select public.process_sla_checks(now());'
        );
      end if;
    exception when others then
      null;
    end;
  end if;
end $$;
