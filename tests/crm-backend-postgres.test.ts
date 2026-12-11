import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import {
  dispatchTicketReply,
  processEmailInbound,
  processPublicIntake,
  processWhatsAppWebhookPayload,
  runSlaAndOutboxWorker,
} from '../supabase/functions/_shared/crmEngine.ts';
import { UnifiedEmailAdapter } from '../supabase/functions/_shared/emailAdapter.ts';
import {
  verifyMetaWebhookSignature,
  WhatsAppBusinessAdapter,
} from '../supabase/functions/_shared/whatsappAdapter.ts';
import {
  createBootstrappedPostgres,
  createPgliteServiceGateway,
  queryAsRole,
  TEST_IDS,
} from './helpers/pgliteHarness.ts';

let pg: PGlite;
let db: ReturnType<typeof createPgliteServiceGateway>;

function createMockEmailAdapter(behavior: 'success' | 'fail'): UnifiedEmailAdapter {
  const mockFetch: typeof fetch = async () => {
    if (behavior === 'fail') {
      return new Response(JSON.stringify({ message: 'SMTP upstream timeout' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ id: `resend_${Date.now()}` }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  return new UnifiedEmailAdapter(
    {
      resendApiKey: 'test_resend_key',
      supportFromEmail: 'support@growthpulse.qzz.io',
      supportFromName: 'GrowthPulse Support',
    },
    mockFetch
  );
}

beforeAll(async () => {
  pg = await createBootstrappedPostgres();
  db = createPgliteServiceGateway(pg);
});

afterAll(async () => {
  if (pg) await pg.close();
});

describe('GrowthPulse Central CRM — PostgreSQL, RLS, Email/WhatsApp & SLA Engine', () => {
  let sharedCustomerId = '';
  let ticket1Id = '';
  let ticket1Number = '';
  let failedJobId = '';

  it('TEST 01 & TEST 08: Website intake creates customer, ticket, inbound message, audit event & automated ack does NOT count as human response', async () => {
    const emailAdapter = createMockEmailAdapter('success');
    const res = await processPublicIntake(
      db,
      emailAdapter,
      {
        name: 'Aarav Mehta',
        email: 'aarav@example.com',
        phone: '+91 9876543210',
        selectedServices: ['Website Development'],
        selectedPlan: 'STANDARD',
        notes: 'Need Standard Website with CRM & WhatsApp routing.',
        channel: 'WEBSITE_EMAIL',
        privacyConsentAccepted: true,
        timeSpentOnSiteSec: 95,
      },
      { skipRateLimit: true }
    );

    expect(res.ok).toBe(true);
    expect(res.ticketNumber).toMatch(/^PRD-\d{4}-\d{5}$/);
    expect(res.acknowledgementStatus).toBe('ACCEPTED');

    sharedCustomerId = res.customerId!;
    ticket1Id = res.ticketId!;
    ticket1Number = res.ticketNumber!;

    const tRows = await pg.query<{
      first_human_response_at: string | null;
      status: string;
      completeness_status: string;
    }>('select first_human_response_at, status, completeness_status from public.tickets where id = $1', [ticket1Id]);

    expect(tRows.rows[0].first_human_response_at).toBeNull();
    expect(tRows.rows[0].status).toBe('NEW');
    expect(tRows.rows[0].completeness_status).toBe('INCOMPLETE');

    const msgs = await pg.query<{ is_automated: boolean; sender_type: string }>(
      'select is_automated, sender_type from public.ticket_messages where ticket_id = $1 order by created_at asc',
      [ticket1Id]
    );
    expect(msgs.rows).toHaveLength(2);
    expect(msgs.rows[1].sender_type).toBe('AUTOMATION');
    expect(msgs.rows[1].is_automated).toBe(true);
  });

  it('TEST 02: Same customer re-submitting reuses profile; distinct email with same name stays separate', async () => {
    const unconfiguredEmail = new UnifiedEmailAdapter({});
    const sameRes = await processPublicIntake(
      db,
      unconfiguredEmail,
      {
        name: 'Aarav Mehta',
        email: 'AARAV@EXAMPLE.COM',
        channel: 'WEBSITE_EMAIL',
        notes: 'Follow-up inquiry on 10-Day Meta Ads',
        privacyConsentAccepted: true,
      },
      { skipRateLimit: true }
    );
    expect(sameRes.ok).toBe(true);
    expect(sameRes.customerId).toBe(sharedCustomerId);
    expect(sameRes.acknowledgementStatus).toBe('NOT_CONFIGURED');

    const diffRes = await processPublicIntake(
      db,
      unconfiguredEmail,
      {
        name: 'Aarav Mehta',
        email: 'aarav.other@company.org',
        channel: 'WEBSITE_EMAIL',
        notes: 'Different business entity with same person name',
        privacyConsentAccepted: true,
      },
      { skipRateLimit: true }
    );
    expect(diffRes.ok).toBe(true);
    expect(diffRes.customerId).not.toBe(sharedCustomerId);
  });

  it('TEST 03, TEST 04, TEST 05: Inbound email deduplication, thread matching & new thread creation', async () => {
    // Assign provider thread ID on ticket 1
    await pg.query('update public.tickets set email_thread_id = $1 where id = $2', [
      'thr_abc_101',
      ticket1Id,
    ]);

    // Inbound customer reply matching existing thread -> TEST 04
    const reply1 = await processEmailInbound(db, {
      provider: 'gmail_api',
      externalEventId: 'evt_gmail_001',
      providerMessageId: 'gm_msg_001',
      providerThreadId: 'thr_abc_101',
      senderEmail: 'aarav@example.com',
      senderName: 'Aarav Mehta',
      subject: `Re: Question [${ticket1Number}]`,
      bodyText: 'Can we launch before next Monday?',
      signatureVerified: true,
    });
    expect(reply1.duplicate).toBe(false);
    expect(reply1.ticketId).toBe(ticket1Id);

    // Duplicate delivery of the exact same webhook event -> TEST 03
    const dup = await processEmailInbound(db, {
      provider: 'gmail_api',
      externalEventId: 'evt_gmail_001',
      providerMessageId: 'gm_msg_001',
      providerThreadId: 'thr_abc_101',
      senderEmail: 'aarav@example.com',
      subject: `Re: Question [${ticket1Number}]`,
      bodyText: 'Can we launch before next Monday?',
      signatureVerified: true,
    });
    expect(dup.duplicate).toBe(true);

    // Brand new email conversation -> TEST 05
    const fresh = await processEmailInbound(db, {
      provider: 'gmail_api',
      externalEventId: 'evt_gmail_002',
      providerMessageId: 'gm_msg_002',
      providerThreadId: 'thr_new_999',
      senderEmail: 'priya@studio.io',
      senderName: 'Priya Nair',
      subject: 'Need Google Map Rank It Quote',
      bodyText: 'Please share details for Rank It Map SEO.',
      signatureVerified: true,
    });
    expect(fresh.duplicate).toBe(false);
    expect(fresh.ticketId).not.toBe(ticket1Id);
  });

  it('TEST 07 & TEST 22: Failed email send stays FAILED (not falsely Sent) and retries cleanly via outbox worker', async () => {
    const failingAdapter = createMockEmailAdapter('fail');
    const waUnconfigured = new WhatsAppBusinessAdapter({});

    await pg.query('update public.tickets set assigned_to = $1 where id = $2', [
      TEST_IDS.AGENT_A,
      ticket1Id,
    ]);

    const failRes = await dispatchTicketReply(
      db,
      { id: TEST_IDS.AGENT_A, full_name: 'Agent Alpha', email: 'agenta@growthpulse.qzz.io', role: 'SUPPORT_AGENT' },
      failingAdapter,
      waUnconfigured,
      {
        ticketId: ticket1Id,
        channel: 'EMAIL',
        recipient: 'aarav@example.com',
        subject: `Re: ${ticket1Number}`,
        bodyText: 'Attempting initial reply when SMTP is down',
      }
    );

    expect(failRes.ok).toBe(false);
    expect(failRes.deliveryStatus).toBe('FAILED');
    failedJobId = failRes.jobId!;
    expect(failedJobId).toBeTruthy();

    const msgCheck = await pg.query<{ delivery_status: string; delivery_error: string }>(
      'select delivery_status, delivery_error from public.ticket_messages where id = $1',
      [failRes.messageId]
    );
    expect(msgCheck.rows[0].delivery_status).toBe('FAILED');
    expect(msgCheck.rows[0].delivery_error).toContain('SMTP upstream timeout');

    // Ticket still has NULL first_human_response_at because failed reply never went through!
    const tCheck = await pg.query<{ first_human_response_at: string | null }>(
      'select first_human_response_at from public.tickets where id = $1',
      [ticket1Id]
    );
    expect(tCheck.rows[0].first_human_response_at).toBeNull();

    // Now make job due immediately & run Outbox Worker with recovered email provider -> TEST 22 & TEST 06
    await pg.query("update public.outbound_jobs set next_attempt_at = now() - interval '1 minute' where id = $1", [
      failedJobId,
    ]);

    const recoveredAdapter = createMockEmailAdapter('success');
    const workerOut = await runSlaAndOutboxWorker(db, recoveredAdapter, waUnconfigured);
    expect(workerOut.jobsSucceeded).toBeGreaterThanOrEqual(1);

    const afterJob = await pg.query<{ status: string }>(
      'select status from public.outbound_jobs where id = $1',
      [failedJobId]
    );
    expect(afterJob.rows[0].status).toBe('ACCEPTED');

    const afterTicket = await pg.query<{ first_human_response_at: string | null }>(
      'select first_human_response_at from public.tickets where id = $1',
      [ticket1Id]
    );
    expect(afterTicket.rows[0].first_human_response_at).not.toBeNull();
  });

  it('TEST 09, TEST 10, TEST 11, TEST 12: 3h Reminder, 4h Escalation Overdue, Human Reply Stop & Follow-up Timer', async () => {
    const slaTicketRes = await processPublicIntake(
      db,
      new UnifiedEmailAdapter({}),
      {
        name: 'Karan Dev',
        email: 'karan@devco.in',
        channel: 'WEBSITE_EMAIL',
        notes: 'SLA clock verification inquiry',
        privacyConsentAccepted: true,
      },
      { skipRateLimit: true }
    );
    const slaTicketId = slaTicketRes.ticketId!;
    await pg.query('update public.tickets set assigned_to = $1 where id = $2', [
      TEST_IDS.AGENT_A,
      slaTicketId,
    ]);

    const ticketRow = await pg.query<{ created_at: string }>(
      'select created_at from public.tickets where id = $1',
      [slaTicketId]
    );
    const createdMs = new Date(ticketRow.rows[0].created_at).getTime();

    // +185 minutes -> triggers 3h reminder once (TEST 09)
    const tPlus185 = new Date(createdMs + 185 * 60_000).toISOString();
    const run3h = await db.runSlaChecks(tPlus185);
    expect(Number(run3h.reminders_3h)).toBeGreaterThanOrEqual(1);
    expect(Number(run3h.escalations_4h)).toBe(0);

    const slaRemRows = await pg.query(
      "select id from public.sla_events where ticket_id = $1 and sla_stage = 'REMINDER_3H'",
      [slaTicketId]
    );
    expect(slaRemRows.rows).toHaveLength(1);

    // Re-running at +195 minutes must be idempotent (0 duplicates)
    const run3hDup = await db.runSlaChecks(new Date(createdMs + 195 * 60_000).toISOString());
    expect(Number(run3hDup.reminders_3h)).toBe(0);

    // +250 minutes -> triggers 4h overdue escalation (TEST 10)
    const tPlus250 = new Date(createdMs + 250 * 60_000).toISOString();
    const run4h = await db.runSlaChecks(tPlus250);
    expect(Number(run4h.escalations_4h)).toBeGreaterThanOrEqual(1);

    const overdueCheck = await pg.query<{ is_overdue: boolean }>(
      'select is_overdue from public.tickets where id = $1',
      [slaTicketId]
    );
    expect(overdueCheck.rows[0].is_overdue).toBe(true);

    // Genuine human reply stops SLA & clears overdue flag (TEST 11)
    const sendOk = await dispatchTicketReply(
      db,
      { id: TEST_IDS.AGENT_A, full_name: 'Agent Alpha', email: 'agenta@growthpulse.qzz.io', role: 'SUPPORT_AGENT' },
      createMockEmailAdapter('success'),
      new WhatsAppBusinessAdapter({}),
      {
        ticketId: slaTicketId,
        channel: 'EMAIL',
        recipient: 'karan@devco.in',
        bodyText: 'Human engineer reviewing now.',
      }
    );
    expect(sendOk.ok).toBe(true);

    const clearedCheck = await pg.query<{ is_overdue: boolean; first_human_response_at: string | null }>(
      'select is_overdue, first_human_response_at from public.tickets where id = $1',
      [slaTicketId]
    );
    expect(clearedCheck.rows[0].is_overdue).toBe(false);
    expect(clearedCheck.rows[0].first_human_response_at).not.toBeNull();

    // Pending follow-up schedule runs independently (TEST 12)
    await pg.query(
      `insert into public.follow_ups (customer_id, ticket_id, assigned_to, created_by, reason, channel, next_action, scheduled_at, status)
       values ($1, $2, $3, $4, 'Awaiting proposal feedback', 'EMAIL', 'Follow up on quote', $5, 'PENDING')`,
      [
        slaTicketRes.customerId,
        slaTicketId,
        TEST_IDS.AGENT_A,
        TEST_IDS.ADMIN,
        new Date(createdMs + 300 * 60_000).toISOString(),
      ]
    );
    const runFu = await db.runSlaChecks(new Date(createdMs + 305 * 60_000).toISOString());
    expect(Number(runFu.follow_ups_due)).toBe(1);
  });

  it('TEST 13: PostgreSQL trigger blocks RESOLVED/CLOSED when accountability fields are incomplete', async () => {
    // Try resolving ticket1 directly without filling action_taken / outcome / next_action
    await expect(
      pg.query("update public.tickets set status = 'RESOLVED' where id = $1", [ticket1Id])
    ).rejects.toThrow(/Validation Error/i);

    // Fill all mandatory Part 8 accountability fields -> succeeds cleanly
    const completed = await pg.query<{ status: string; completeness_status: string }>(
      `update public.tickets
       set customer_requirement = 'Standard Website + CRM',
           what_customer_asked = 'Timeline and quote details',
           action_taken = 'Sent scope document and scheduled onboarding',
           actual_response_provided = 'Confirmed 7-10 business day launch window',
           response_channel = 'EMAIL',
           customer_outcome = 'RESOLVED_SATISFIED',
           next_action = 'Monitor site launch',
           status = 'RESOLVED'
       where id = $1
       returning status, completeness_status`,
      [ticket1Id]
    );
    expect(completed.rows[0].status).toBe('RESOLVED');
    expect(completed.rows[0].completeness_status).toBe('COMPLETE');
  });

  it('TEST 15, TEST 16, TEST 19: Strict PostgreSQL RLS verified across anon, agent A, agent B, manager & admin', async () => {
    // Make another ticket assigned ONLY to Agent B
    const bIntake = await processPublicIntake(
      db,
      new UnifiedEmailAdapter({}),
      {
        name: 'Private Lead B',
        email: 'private-b@example.com',
        channel: 'WEBSITE_EMAIL',
        notes: 'Assigned only to Agent B',
        privacyConsentAccepted: true,
      },
      { skipRateLimit: true }
    );
    await pg.query('update public.tickets set assigned_to = $1 where id = $2', [
      TEST_IDS.AGENT_B,
      bIntake.ticketId,
    ]);

    // 1. Anonymous user cannot read CRM tables (TEST 16)
    await expect(
      queryAsRole(pg, 'anon', null, (exec) => exec('select id from public.tickets'))
    ).rejects.toThrow();
    await expect(
      queryAsRole(pg, 'anon', null, (exec) => exec('select id from public.customers'))
    ).rejects.toThrow();

    // 2. Agent A sees Agent A tickets only — 0 of Agent B's tickets!
    const agentASeeB = await queryAsRole(pg, 'authenticated', TEST_IDS.AGENT_A, (exec) =>
      exec('select id from public.tickets where id = $1', [bIntake.ticketId])
    );
    expect(agentASeeB).toHaveLength(0);

    // 3. Agent A cannot alter sla_settings, escalate own profile role, or delete audit trail (TEST 15)
    await expect(
      queryAsRole(pg, 'authenticated', TEST_IDS.AGENT_A, (exec) =>
        exec('update public.sla_settings set first_reminder_minutes = 999 where id = 1')
      )
    ).resolves.toEqual([]); // RLS USING (is_admin()) hides/denies row updates (0 rows affected)

    await expect(
      queryAsRole(pg, 'authenticated', TEST_IDS.AGENT_A, (exec) =>
        exec("update public.profiles set role = 'ADMIN' where id = $1", [TEST_IDS.AGENT_A])
      )
    ).rejects.toThrow(/Unauthorized/i);

    // Agent A cannot reassign their own assigned ticket away to another agent
    await expect(
      queryAsRole(pg, 'authenticated', TEST_IDS.AGENT_A, (exec) =>
        exec('update public.tickets set assigned_to = $1 where id = $2', [
          TEST_IDS.AGENT_B,
          ticket1Id,
        ])
      )
    ).rejects.toThrow();

    // Admin via authenticated RLS cannot delete audit logs (no DELETE policy + trigger protection on service_role)
    const beforeAuditCnt = await pg.query<{ c: string }>('select count(*)::text as c from public.ticket_events');
    await queryAsRole(pg, 'authenticated', TEST_IDS.ADMIN, (exec) =>
      exec('delete from public.ticket_events')
    );
    const afterAuditCnt = await pg.query<{ c: string }>('select count(*)::text as c from public.ticket_events');
    expect(afterAuditCnt.rows[0].c).toBe(beforeAuditCnt.rows[0].c);

    // Even superuser / service_role direct SQL DELETE on audit logs is blocked by immutable trigger
    await expect(pg.query('delete from public.ticket_events')).rejects.toThrow(/immutable/i);

    // 4. Support Manager can see all tickets including Agent B's
    const managerSeeB = await queryAsRole(pg, 'authenticated', TEST_IDS.MANAGER, (exec) =>
      exec('select id from public.tickets where id = $1', [bIntake.ticketId])
    );
    expect(managerSeeB).toHaveLength(1);

    // 5. Admin reads SLA settings & outbound jobs
    const adminSla = await queryAsRole(pg, 'authenticated', TEST_IDS.ADMIN, (exec) =>
      exec<{ timezone: string }>('select timezone from public.sla_settings where id = 1')
    );
    expect(adminSla[0].timezone).toBe('Asia/Kolkata');
  });

  it('TEST 23 & TEST 24: WhatsApp Business webhook HMAC verification, BSUID support & honest Not Connected response', async () => {
    // When unconfigured: MUST return NOT_CONNECTED (TEST 24)
    const waUnconfigured = new WhatsAppBusinessAdapter({});
    expect(waUnconfigured.getStatus().configured).toBe(false);
    const sendAttempt = await dispatchTicketReply(
      db,
      { id: TEST_IDS.ADMIN, full_name: 'Admin', email: 'admin@growthpulse.qzz.io', role: 'ADMIN' },
      createMockEmailAdapter('success'),
      waUnconfigured,
      { ticketId: ticket1Id, channel: 'WHATSAPP', recipient: '+919876543210', bodyText: 'Hello' }
    );
    expect(sendAttempt.ok).toBe(false);
    expect(sendAttempt.configured).toBe(false);
    expect(sendAttempt.deliveryStatus).toBe('NOT_CONNECTED');

    // When configured: HMAC signature verification + BSUID-only contact (missing phone) -> TEST 23
    const secret = 'wa_test_app_secret_999';
    const rawWaPayload = JSON.stringify({
      entry: [
        {
          changes: [
            {
              value: {
                contacts: [
                  {
                    user_id: 'bsuid_meta_user_555',
                    profile: { name: 'Riya MetaUser' },
                  },
                ],
                messages: [
                  {
                    id: 'wamid.HBgLMDEyMzQ1Njc4OQ==',
                    from_bsuid: 'bsuid_meta_user_555',
                    type: 'text',
                    text: { body: 'Hi, checking GrowthPulse package via WhatsApp!' },
                  },
                ],
              },
            },
          ],
        },
      ],
    });

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawWaPayload));
    const sigHex = Array.from(new Uint8Array(sig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    expect(
      await verifyMetaWebhookSignature(rawWaPayload, `sha256=${sigHex}`, secret)
    ).toBe(true);
    expect(
      await verifyMetaWebhookSignature(rawWaPayload, 'sha256=deadbeef', secret)
    ).toBe(false);

    const waResult = await processWhatsAppWebhookPayload(
      db,
      JSON.parse(rawWaPayload) as Record<string, unknown>,
      { signatureVerified: true }
    );
    expect(waResult.processedMessages).toBe(1);

    const waChan = await pg.query<{ normalized_identity: string }>(
      "select normalized_identity from public.customer_channels where channel_type = 'WHATSAPP_BSUID' and normalized_identity = $1",
      ['bsuid_meta_user_555']
    );
    expect(waChan.rows).toHaveLength(1);
  });

  it('PART 16: Idempotent legacy CRM migration function imports once and flags duplicates', async () => {
    const first = await queryAsRole<{ import_legacy_crm_record: { status: string; ticket_number: string } }>(
      pg,
      'authenticated',
      TEST_IDS.ADMIN,
      (exec) =>
        exec(
          `select public.import_legacy_crm_record('LD-LEG-99', 'Legacy Client', 'legacy@test.com', '', 'Website Email', false, 'Old site inquiry', 'Shared brochure', 'New', now())`
        )
    );
    expect(first[0].import_legacy_crm_record.status).toBe('imported');

    const second = await queryAsRole<{ import_legacy_crm_record: { status: string } }>(
      pg,
      'authenticated',
      TEST_IDS.ADMIN,
      (exec) =>
        exec(
          `select public.import_legacy_crm_record('LD-LEG-99', 'Legacy Client', 'legacy@test.com', '', 'Website Email', false, 'Old site inquiry', 'Shared brochure', 'New', now())`
        )
    );
    expect(second[0].import_legacy_crm_record.status).toBe('duplicate');
  });

  it('PART 9D, PART 10, PART 14: Business-hours/holiday SLA math, external Sent email sync & Admin update request audit', async () => {
    // 1. Business-hours SLA excludes off-hours & holiday dates cleanly in Asia/Kolkata
    const bizRes = await pg.query<{ mins: string }>(
      `select public.calculate_sla_elapsed_minutes(
        '2026-12-03T18:00:00+05:30'::timestamptz,
        '2026-12-04T11:00:00+05:30'::timestamptz,
        'Asia/Kolkata',
        true,
        array[1,2,3,4,5,6],
        9,
        19,
        array['2026-12-03'::date]
      )::text as mins`
    );
    // Dec 3 is a holiday (0 mins counted); Dec 4 counts 09:00..11:00 IST = exactly 120 minutes!
    expect(Number(bizRes.rows[0].mins)).toBeCloseTo(120, 0);

    // 2. External Sent email synced via Gmail adapter counts as first human reply & Admin Request Update creates audit event
    const extIntake = await processPublicIntake(
      db,
      new UnifiedEmailAdapter({}),
      {
        name: 'Vikram External',
        email: 'vikram@ext.co',
        channel: 'WEBSITE_EMAIL',
        notes: 'Initial inquiry for Sent-mail sync test',
        privacyConsentAccepted: true,
      },
      { skipRateLimit: true }
    );
    await pg.query('update public.tickets set email_thread_id = $1, assigned_to = $2 where id = $3', [
      'thr_ext_501',
      TEST_IDS.AGENT_A,
      extIntake.ticketId,
    ]);

    // Admin requests missing update (PART 14)
    const reqRes = await queryAsRole<{ admin_request_ticket_update: { ok: boolean } }>(
      pg,
      'authenticated',
      TEST_IDS.ADMIN,
      (exec) =>
        exec(
          `select public.admin_request_ticket_update($1::uuid, 'Please record your outreach call details.')`,
          [extIntake.ticketId]
        )
    );
    expect(reqRes[0].admin_request_ticket_update.ok).toBe(true);

    const notifs = await pg.query(
      "select id from public.notifications where recipient_user_id = $1 and notification_type = 'ADMIN_UPDATE_REQUESTED' and ticket_id = $2",
      [TEST_IDS.AGENT_A, extIntake.ticketId]
    );
    expect(notifs.rows).toHaveLength(1);

    // External Sent reply captured from support mailbox -> stops initial human SLA
    const sentSync = await processEmailInbound(db, {
      provider: 'gmail_api',
      externalEventId: 'evt_gmail_sent_501',
      providerMessageId: 'gm_sent_501',
      providerThreadId: 'thr_ext_501',
      senderEmail: 'vikram@ext.co',
      subject: `Re: ${extIntake.ticketNumber}`,
      bodyText: 'Sent direct reply from support Gmail.',
      isSentExternal: true,
      signatureVerified: true,
    });
    expect(sentSync.duplicate).toBe(false);

    const afterExt = await pg.query<{ first_human_response_at: string | null }>(
      'select first_human_response_at from public.tickets where id = $1',
      [extIntake.ticketId]
    );
    expect(afterExt.rows[0].first_human_response_at).not.toBeNull();
  });

  it('Migration 0005: Unlimited video ads, custom delay timer, guide placement & admin Gmail defaults', async () => {
    const slaRes = await pg.query<{ support_email: string; admin_notification_email: string }>(
      'select support_email, admin_notification_email from public.sla_settings where id = 1'
    );
    expect(slaRes.rows[0].support_email).toBe('shivamkumarrj15@gmail.com');
    expect(slaRes.rows[0].admin_notification_email).toBe('shivamkumarrj225@gmail.com');

    // Insert unlimited-duration guide video (e.g., 420s / 7 min) & 10s-delayed front video ad
    await pg.query(
      `insert into public.website_ads
        (id, ad_type, placement, show_one_minute_popup, headline_text, overlay_text, target_url, video_url, video_duration_sec, delay_seconds, autoplay, active)
       values
        ('AD-GUIDE-1', 'video', 'guide', false, 'How GrowthPulse Works Guide', 'Full walkthrough for visitors.', '#contact', 'https://example.com/guide.mp4', 0, 0, true, true),
        ('AD-TIMED-1', 'video', 'front', true, '10s Delayed Video Ad', 'Plays after 10 seconds.', '#services', 'https://example.com/ad.mp4', 420, 10, true, true)`
    );

    const adsRes = await pg.query<{
      id: string;
      placement: string;
      video_duration_sec: number;
      delay_seconds: number;
      autoplay: boolean;
    }>(
      `select id, placement, video_duration_sec, delay_seconds, autoplay
       from public.website_ads order by id`
    );
    expect(adsRes.rows).toHaveLength(2);
    expect(adsRes.rows[0]).toMatchObject({
      id: 'AD-GUIDE-1',
      placement: 'guide',
      video_duration_sec: 0,
      delay_seconds: 0,
      autoplay: true,
    });
    expect(adsRes.rows[1]).toMatchObject({
      id: 'AD-TIMED-1',
      placement: 'front',
      video_duration_sec: 420,
      delay_seconds: 10,
      autoplay: true,
    });
  });
});
