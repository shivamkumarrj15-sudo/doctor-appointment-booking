import type { UnifiedEmailAdapter } from './emailAdapter.ts';
import type { WhatsAppBusinessAdapter } from './whatsappAdapter.ts';

export interface DbRow {
  [key: string]: unknown;
}

/**
 * Minimal database abstraction fulfilled identically by:
 * - Official @supabase/supabase-js service-role client inside Edge Functions
 * - Real PostgreSQL PGlite adapter inside Vitest & Playwright integration harnesses
 */
export interface CrmDbGateway {
  findCustomerByNormalizedEmail(email: string): Promise<DbRow | null>;
  findCustomerByNormalizedPhone(phone: string): Promise<DbRow | null>;
  findCustomerByChannel(channelType: string, normalizedIdentity: string): Promise<DbRow | null>;
  insertCustomer(data: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
    companyName?: string;
    leadSource: string;
  }): Promise<DbRow>;
  updateCustomer(id: string, patch: Record<string, unknown>): Promise<DbRow>;
  upsertCustomerChannel(data: {
    customerId: string;
    channelType: 'EMAIL' | 'WHATSAPP_PHONE' | 'WHATSAPP_BSUID' | 'PHONE' | 'OTHER';
    externalIdentity: string;
    normalizedIdentity: string;
    displayLabel: string;
    verified?: boolean;
  }): Promise<void>;

  createTicket(data: Record<string, unknown>): Promise<DbRow>;
  getTicketById(ticketId: string): Promise<DbRow | null>;
  findTicketByNumber(ticketNumber: string): Promise<DbRow | null>;
  findTicketByEmailThread(threadId: string): Promise<DbRow | null>;
  findOpenWhatsAppTicketByCustomer(customerId: string): Promise<DbRow | null>;
  updateTicket(ticketId: string, patch: Record<string, unknown>): Promise<DbRow>;

  insertTicketMessage(data: Record<string, unknown>): Promise<{ row: DbRow; duplicate: boolean }>;
  updateTicketMessageById(id: string, patch: Record<string, unknown>): Promise<void>;
  updateTicketMessageByProviderId(provider: string, providerMessageId: string, patch: Record<string, unknown>): Promise<void>;

  insertWebhookEvent(data: {
    provider: string;
    externalEventId: string;
    eventType: string;
    signatureVerified: boolean;
    payloadHash: string;
    rawPayload: unknown;
  }): Promise<{ inserted: boolean; id?: string }>;
  updateWebhookEvent(id: string, status: 'PROCESSED' | 'DUPLICATE' | 'FAILED', error?: string): Promise<void>;

  insertOutboundJob(data: Record<string, unknown>): Promise<DbRow | null>;
  updateOutboundJob(id: string, patch: Record<string, unknown>): Promise<void>;
  listDueOutboundJobs(limit: number): Promise<DbRow[]>;

  listStaffByRoles(roles: string[]): Promise<DbRow[]>;
  insertNotifications(rows: Array<Record<string, unknown>>): Promise<void>;
  getSlaSettings(): Promise<DbRow>;
  runSlaChecks(nowIso?: string): Promise<Record<string, unknown>>;
  recordIntakeRateHit(ipHash: string): Promise<number>;
  updateIntegrationStatus(key: string, patch: Record<string, unknown>): Promise<void>;
}

export function normalizeEmailIdentity(raw?: string | null): string {
  return (raw || '').trim().toLowerCase();
}

export function normalizePhoneIdentity(raw?: string | null): string {
  return (raw || '').replace(/\D/g, '');
}

export function extractTicketNumberToken(subject?: string | null): string | null {
  if (!subject) return null;
  const m = subject.match(/PRD-\d{4}-\d{4,}/i);
  return m ? m[0].toUpperCase() : null;
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Reliable identity resolution: only matches on strong unique keys
 * (normalized email, normalized phone >=7 digits, or exact customer_channels identity).
 * Never merges two profiles on name heuristics alone.
 */
export async function resolveOrCreateCustomer(
  db: CrmDbGateway,
  input: {
    fullName?: string;
    email?: string;
    phone?: string;
    bsuid?: string;
    companyName?: string;
    leadSource: string;
  }
): Promise<{ customer: DbRow; created: boolean }> {
  const normEmail = normalizeEmailIdentity(input.email);
  const normPhone = normalizePhoneIdentity(input.phone);
  const normBsuid = (input.bsuid || '').trim();
  const cleanName = (input.fullName || '').trim() || 'Unknown Visitor';

  let customer: DbRow | null = null;

  if (normEmail && normEmail.includes('@')) {
    customer =
      (await db.findCustomerByChannel('EMAIL', normEmail)) ||
      (await db.findCustomerByNormalizedEmail(normEmail));
  }

  if (!customer && normPhone.length >= 7) {
    customer =
      (await db.findCustomerByChannel('WHATSAPP_PHONE', normPhone)) ||
      (await db.findCustomerByChannel('PHONE', normPhone)) ||
      (await db.findCustomerByNormalizedPhone(normPhone));
  }

  if (!customer && normBsuid) {
    customer = await db.findCustomerByChannel('WHATSAPP_BSUID', normBsuid);
  }

  let created = false;
  if (!customer) {
    customer = await db.insertCustomer({
      fullName: cleanName,
      email: normEmail ? input.email!.trim() : null,
      phone: normPhone.length >= 7 ? input.phone!.trim() : null,
      companyName: (input.companyName || '').trim(),
      leadSource: input.leadSource,
    });
    created = true;
  } else {
    const patch: Record<string, unknown> = { last_contact_at: new Date().toISOString() };
    if (
      cleanName !== 'Unknown Visitor' &&
      (!customer.full_name || customer.full_name === 'Unknown Visitor' || customer.full_name === 'unknown')
    ) {
      patch.full_name = cleanName;
    }
    if (normEmail && !customer.email) {
      patch.email = input.email!.trim();
    }
    if (normPhone.length >= 7 && !customer.phone) {
      patch.phone = input.phone!.trim();
    }
    customer = await db.updateCustomer(String(customer.id), patch);
  }

  const customerId = String(customer.id);
  if (normEmail && normEmail.includes('@')) {
    await db.upsertCustomerChannel({
      customerId,
      channelType: 'EMAIL',
      externalIdentity: input.email!.trim(),
      normalizedIdentity: normEmail,
      displayLabel: 'Primary Email',
      verified: true,
    });
  }
  if (normPhone.length >= 7) {
    await db.upsertCustomerChannel({
      customerId,
      channelType: normBsuid ? 'WHATSAPP_PHONE' : 'PHONE',
      externalIdentity: input.phone!.trim(),
      normalizedIdentity: normPhone,
      displayLabel: normBsuid ? 'WhatsApp Phone' : 'Phone',
      verified: true,
    });
  }
  if (normBsuid) {
    await db.upsertCustomerChannel({
      customerId,
      channelType: 'WHATSAPP_BSUID',
      externalIdentity: normBsuid,
      normalizedIdentity: normBsuid,
      displayLabel: 'WhatsApp Business User ID',
      verified: true,
    });
  }

  return { customer, created };
}

export async function processPublicIntake(
  db: CrmDbGateway,
  emailAdapter: UnifiedEmailAdapter,
  input: {
    name?: string;
    email?: string;
    phone?: string;
    companyName?: string;
    selectedServices?: string[];
    selectedPlan?: string | null;
    requirements?: string[];
    category?: string;
    isComplaint?: boolean;
    channel: 'WEBSITE_EMAIL' | 'WEBSITE_WHATSAPP';
    notes?: string;
    timeSpentOnSiteSec?: number;
    privacyConsentAccepted?: boolean;
    turnstileToken?: string;
    honeypot?: string;
    clientIp?: string;
  },
  options?: {
    turnstileSecret?: string;
    skipRateLimit?: boolean;
  }
): Promise<{
  ok: boolean;
  statusCode: number;
  error?: string;
  customerId?: string;
  ticketId?: string;
  ticketNumber?: string;
  acknowledgementStatus?: 'SENT' | 'ACCEPTED' | 'FAILED' | 'NOT_CONFIGURED' | 'NOT_REQUESTED';
  acknowledgementError?: string;
}> {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: false, statusCode: 400, error: 'Spam trap rejected submission.' };
  }

  if (options?.turnstileSecret && options.turnstileSecret.trim()) {
    if (!input.turnstileToken?.trim()) {
      return { ok: false, statusCode: 400, error: 'CAPTCHA verification required.' };
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: options.turnstileSecret.trim(),
        response: input.turnstileToken.trim(),
      }),
    });
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return { ok: false, statusCode: 403, error: 'CAPTCHA check failed. Please retry.' };
    }
  }

  if (!options?.skipRateLimit && input.clientIp) {
    const ipHash = await sha256Hex(input.clientIp);
    const recentCount = await db.recordIntakeRateHit(ipHash);
    if (recentCount > 12) {
      return {
        ok: false,
        statusCode: 429,
        error: 'Rate limit exceeded. Please wait before submitting another inquiry.',
      };
    }
  }

  const cleanEmail = (input.email || '').trim();
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, statusCode: 400, error: 'Invalid email address format.' };
  }

  const cleanNotes = (input.notes || '').trim();
  const services = Array.isArray(input.selectedServices) ? input.selectedServices : [];
  const reqs = Array.isArray(input.requirements) ? input.requirements : [];

  if (!cleanNotes && services.length === 0 && !input.selectedPlan && !cleanEmail) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Please enter inquiry details or select at least one service.',
    };
  }

  const { customer } = await resolveOrCreateCustomer(db, {
    fullName: input.name,
    email: cleanEmail || undefined,
    phone: input.phone,
    companyName: input.companyName,
    leadSource: input.channel === 'WEBSITE_WHATSAPP' ? 'website_whatsapp' : 'website_form',
  });

  const requirementSummary =
    [
      services.length ? `Services: ${services.join(', ')}` : '',
      input.selectedPlan ? `Plan: ${input.selectedPlan}` : '',
      reqs.length ? `Tags: ${reqs.join(', ')}` : '',
      cleanNotes,
    ]
      .filter(Boolean)
      .join(' | ') || `Website inquiry via ${input.channel}`;

  const ticket = await db.createTicket({
    customer_id: customer.id,
    subject: `${input.isComplaint ? '[Complaint] ' : ''}${
      services[0] || input.category || 'Website Inquiry'
    } — ${customer.full_name}`,
    description: requirementSummary,
    channel: input.channel,
    category: input.isComplaint ? 'Support Complaint' : input.category || services[0] || 'General Inquiry',
    inquiry_type: input.isComplaint ? 'Complaint' : 'Inquiry',
    selected_services: services,
    selected_plan: input.selectedPlan || null,
    requirements: reqs,
    is_complaint: Boolean(input.isComplaint),
    priority: input.isComplaint ? 'HIGH' : 'MEDIUM',
    status: 'NEW',
    time_spent_on_site_sec: Math.max(0, Math.round(Number(input.timeSpentOnSiteSec || 0))),
    privacy_consent_at: input.privacyConsentAccepted ? new Date().toISOString() : null,
    what_customer_asked: cleanNotes || requirementSummary,
    customer_requirement: requirementSummary,
    unread_customer_reply: true,
    submission_metadata: {
      consent_accepted: Boolean(input.privacyConsentAccepted),
      source_channel: input.channel,
    },
  });

  await db.insertTicketMessage({
    ticket_id: ticket.id,
    sender_type: 'CUSTOMER',
    sender_identity: cleanEmail || (customer.phone as string) || String(customer.full_name),
    direction: 'INBOUND',
    channel: input.channel,
    subject: ticket.subject,
    message_body: requirementSummary,
    delivery_status: 'RECEIVED',
    is_automated: false,
  });

  // Notify Managers & Admins about new incoming ticket
  const notifyStaff = await db.listStaffByRoles(['ADMIN', 'SUPPORT_MANAGER']);
  if (notifyStaff.length > 0) {
    await db.insertNotifications(
      notifyStaff.map((s) => ({
        recipient_user_id: s.id,
        ticket_id: ticket.id,
        notification_type: 'NEW_TICKET',
        title: `New ${input.isComplaint ? 'Complaint' : 'Inquiry'}: ${ticket.ticket_number}`,
        message: `${customer.full_name} via ${input.channel}: ${requirementSummary.slice(0, 140)}`,
      }))
    );
  }

  let acknowledgementStatus: 'SENT' | 'ACCEPTED' | 'FAILED' | 'NOT_CONFIGURED' | 'NOT_REQUESTED' =
    'NOT_REQUESTED';
  let acknowledgementError: string | undefined;

  if (cleanEmail) {
    const slaSettings = await db.getSlaSettings();
    const ackSubject = `[GrowthPulse] We received your inquiry [${ticket.ticket_number}]`;
    const ackBody = [
      `Hello ${customer.full_name === 'Unknown Visitor' ? 'there' : customer.full_name},`,
      '',
      `Thank you for contacting GrowthPulse! Your request has been safely received and logged under Ticket ${ticket.ticket_number}.`,
      '',
      `Inquiry Summary: ${requirementSummary}`,
      `Support Desk: ${slaSettings.support_email || 'support@growthpulse.qzz.io'}`,
      '',
      'Our team will verify your details and respond within a few hours (or 1–2 business days for detailed project scopes).',
      'Note: This is an automated confirmation; a dedicated team member will follow up personally.',
    ].join('\n');

    const { row: ackMsgRow } = await db.insertTicketMessage({
      ticket_id: ticket.id,
      sender_type: 'AUTOMATION',
      sender_identity: String(slaSettings.support_email || 'support@growthpulse.qzz.io'),
      direction: 'OUTBOUND',
      channel: 'EMAIL',
      subject: ackSubject,
      message_body: ackBody,
      delivery_status: 'QUEUED',
      is_automated: true,
    });

    const jobRow = await db.insertOutboundJob({
      job_type: 'AUTO_ACK_EMAIL',
      channel: 'EMAIL',
      ticket_id: ticket.id,
      message_id: ackMsgRow.id,
      recipient: cleanEmail,
      payload: {
        subject: ackSubject,
        text: ackBody,
        ticket_number: ticket.ticket_number,
      },
      payload_reference: String(ticket.ticket_number),
      status: 'QUEUED',
      idempotency_key: `AUTO_ACK_${ticket.id}`,
    });

    const providerStatus = emailAdapter.getStatus();
    if (!providerStatus.configured) {
      acknowledgementStatus = 'NOT_CONFIGURED';
      acknowledgementError = `Email provider not configured (${providerStatus.missing.join(', ')}).`;
      await db.updateTicketMessageById(String(ackMsgRow.id), {
        delivery_status: 'FAILED',
        delivery_error: acknowledgementError,
      });
      if (jobRow?.id) {
        await db.updateOutboundJob(String(jobRow.id), {
          status: 'FAILED',
          attempt_count: 1,
          last_error: acknowledgementError,
        });
      }
    } else {
      const sendRes = await emailAdapter.sendEmail({
        to: [cleanEmail],
        replyTo: String(slaSettings.support_email || 'support@growthpulse.qzz.io'),
        subject: ackSubject,
        text: ackBody,
      });

      if (sendRes.ok) {
        acknowledgementStatus = sendRes.status;
        await db.updateTicketMessageById(String(ackMsgRow.id), {
          delivery_status: sendRes.status,
          provider: sendRes.provider,
          provider_message_id: sendRes.providerMessageId,
          provider_thread_id: sendRes.providerThreadId,
          sent_at: new Date().toISOString(),
        });
        if (sendRes.providerThreadId) {
          await db.updateTicket(String(ticket.id), {
            email_thread_id: sendRes.providerThreadId,
          });
        }
        if (jobRow?.id) {
          await db.updateOutboundJob(String(jobRow.id), {
            status: sendRes.status,
            attempt_count: 1,
            provider_message_id: sendRes.providerMessageId,
          });
        }
        await db.updateIntegrationStatus('support_email', {
          connected: true,
          provider_name: sendRes.provider,
          config_completeness: 100,
          last_event_at: new Date().toISOString(),
          last_error: null,
        });
      } else {
        acknowledgementStatus = 'FAILED';
        acknowledgementError = sendRes.error;
        await db.updateTicketMessageById(String(ackMsgRow.id), {
          delivery_status: 'FAILED',
          provider: sendRes.provider,
          delivery_error: sendRes.error,
        });
        if (jobRow?.id) {
          await db.updateOutboundJob(String(jobRow.id), {
            status: 'FAILED',
            attempt_count: 1,
            last_error: sendRes.error,
            next_attempt_at: new Date(Date.now() + 120_000).toISOString(),
          });
        }
        await db.updateIntegrationStatus('support_email', {
          last_error: sendRes.error || 'Auto-ack email failed',
        });
      }
    }
  }

  return {
    ok: true,
    statusCode: 201,
    customerId: String(customer.id),
    ticketId: String(ticket.id),
    ticketNumber: String(ticket.ticket_number),
    acknowledgementStatus,
    acknowledgementError,
  };
}

export async function processEmailInbound(
  db: CrmDbGateway,
  payload: {
    provider: string;
    externalEventId: string;
    providerMessageId: string;
    providerThreadId?: string;
    senderEmail: string;
    senderName?: string;
    subject: string;
    bodyText: string;
    isSentExternal?: boolean;
    signatureVerified: boolean;
  },
  emailAdapter?: UnifiedEmailAdapter
): Promise<{ ok: boolean; duplicate?: boolean; ticketId?: string; messageId?: string }> {
  const hash = await sha256Hex(JSON.stringify(payload));
  const wh = await db.insertWebhookEvent({
    provider: payload.provider,
    externalEventId: payload.externalEventId,
    eventType: payload.isSentExternal ? 'EMAIL_SENT_EXTERNAL' : 'EMAIL_INBOUND',
    signatureVerified: payload.signatureVerified,
    payloadHash: hash,
    rawPayload: payload,
  });

  if (!wh.inserted) {
    return { ok: true, duplicate: true };
  }

  try {
    const cleanEmail = payload.senderEmail.trim();
    const tokenNum = extractTicketNumberToken(payload.subject);
    let ticket: DbRow | null = null;

    if (payload.providerThreadId) {
      ticket = await db.findTicketByEmailThread(payload.providerThreadId);
    }
    if (!ticket && tokenNum) {
      ticket = await db.findTicketByNumber(tokenNum);
    }

    const { customer } = await resolveOrCreateCustomer(db, {
      fullName: payload.senderName,
      email: cleanEmail,
      leadSource: 'inbound_email',
    });

    const isBrandNewTicket = !ticket;
    if (!ticket) {
      ticket = await db.createTicket({
        customer_id: customer.id,
        subject: payload.subject.trim() || 'Inbound Support Email',
        description: payload.bodyText.trim(),
        channel: 'EMAIL',
        category: 'Email Inquiry',
        status: 'NEW',
        email_thread_id: payload.providerThreadId || null,
        what_customer_asked: payload.bodyText.trim(),
        customer_requirement: payload.bodyText.trim(),
        unread_customer_reply: true,
      });

      const managers = await db.listStaffByRoles(['ADMIN', 'SUPPORT_MANAGER']);
      if (managers.length) {
        await db.insertNotifications(
          managers.map((m) => ({
            recipient_user_id: m.id,
            ticket_id: ticket!.id,
            notification_type: 'NEW_EMAIL_TICKET',
            title: `New Email Ticket ${ticket!.ticket_number}`,
            message: `${customer.full_name} (${cleanEmail}): ${payload.subject}`,
          }))
        );
      }
    } else {
      if (payload.providerThreadId && !ticket.email_thread_id) {
        await db.updateTicket(String(ticket.id), { email_thread_id: payload.providerThreadId });
      }
      if (ticket.assigned_to && !payload.isSentExternal) {
        await db.insertNotifications([
          {
            recipient_user_id: ticket.assigned_to,
            ticket_id: ticket.id,
            notification_type: 'CUSTOMER_REPLY',
            title: `Customer Reply on ${ticket.ticket_number}`,
            message: `${customer.full_name}: ${payload.bodyText.slice(0, 120)}`,
          },
        ]);
      }
    }

    const msgRes = await db.insertTicketMessage({
      ticket_id: ticket.id,
      sender_type: payload.isSentExternal ? 'AGENT' : 'CUSTOMER',
      sender_identity: cleanEmail,
      direction: payload.isSentExternal ? 'OUTBOUND' : 'INBOUND',
      channel: 'EMAIL',
      subject: payload.subject,
      message_body: payload.bodyText.trim(),
      provider: payload.provider,
      provider_message_id: payload.providerMessageId,
      provider_thread_id: payload.providerThreadId || null,
      delivery_status: payload.isSentExternal ? 'SENT' : 'RECEIVED',
      is_automated: false,
      metadata: payload.isSentExternal ? { synced_external_mailbox: true } : {},
    });

    // Send polite automated verification reply on brand-new inbound emails when email provider is configured
    if (isBrandNewTicket && !payload.isSentExternal && !msgRes.duplicate && emailAdapter) {
      const adapterStatus = emailAdapter.getStatus();
      if (adapterStatus.configured) {
        const ackSubject = `Re: ${payload.subject.trim() || 'Your Inquiry'} [${ticket.ticket_number}]`;
        const ackBody = [
          `Hello ${customer.full_name === 'Unknown Visitor' ? 'there' : customer.full_name},`,
          '',
          `Thank you for emailing GrowthPulse! We have received your message and created Ticket ${ticket.ticket_number}.`,
          '',
          'Our team will verify your request and get back to you within a few hours (or 1–2 business days for detailed scopes).',
          'Note: This is an automated verification receipt; a team specialist will reply personally.',
        ].join('\n');

        const ackSend = await emailAdapter.sendEmail({
          to: [cleanEmail],
          subject: ackSubject,
          text: ackBody,
          inReplyTo: payload.providerMessageId,
          threadId: payload.providerThreadId || undefined,
        });

        await db.insertTicketMessage({
          ticket_id: ticket.id,
          sender_type: 'AUTOMATION',
          sender_identity: adapterStatus.provider,
          direction: 'OUTBOUND',
          channel: 'EMAIL',
          subject: ackSubject,
          message_body: ackBody,
          provider: ackSend.provider,
          provider_message_id: ackSend.providerMessageId || null,
          provider_thread_id: ackSend.providerThreadId || payload.providerThreadId || null,
          delivery_status: ackSend.ok ? ackSend.status : 'FAILED',
          delivery_error: ackSend.ok ? null : ackSend.error || 'Auto-reply send failed',
          is_automated: true,
        });
      }
    }

    if (wh.id) {
      await db.updateWebhookEvent(wh.id, msgRes.duplicate ? 'DUPLICATE' : 'PROCESSED');
    }
    await db.updateIntegrationStatus('webhooks', {
      connected: true,
      last_event_at: new Date().toISOString(),
      last_sync_at: new Date().toISOString(),
      last_error: null,
    });

    return {
      ok: true,
      duplicate: msgRes.duplicate,
      ticketId: String(ticket.id),
      messageId: String(msgRes.row.id),
    };
  } catch (err) {
    if (wh.id) {
      await db.updateWebhookEvent(
        wh.id,
        'FAILED',
        err instanceof Error ? err.message : 'Inbound processing error'
      );
    }
    throw err;
  }
}

export async function processWhatsAppWebhookPayload(
  db: CrmDbGateway,
  payload: Record<string, unknown>,
  options: { signatureVerified: boolean }
): Promise<{ ok: boolean; processedMessages: number; processedStatuses: number; duplicates: number }> {
  const entries = Array.isArray(payload.entry) ? payload.entry : [];
  let processedMessages = 0;
  let processedStatuses = 0;
  let duplicates = 0;

  for (const entry of entries as Array<Record<string, unknown>>) {
    const changes = Array.isArray(entry.changes) ? entry.changes : [];
    for (const ch of changes as Array<Record<string, unknown>>) {
      const value = (ch.value || {}) as Record<string, unknown>;
      const contacts = Array.isArray(value.contacts)
        ? (value.contacts as Array<Record<string, unknown>>)
        : [];
      const messages = Array.isArray(value.messages)
        ? (value.messages as Array<Record<string, unknown>>)
        : [];
      const statuses = Array.isArray(value.statuses)
        ? (value.statuses as Array<Record<string, unknown>>)
        : [];

      for (const msg of messages) {
        const wamid = String(msg.id || '');
        if (!wamid) continue;

        const hash = await sha256Hex(JSON.stringify(msg));
        const wh = await db.insertWebhookEvent({
          provider: 'whatsapp_business',
          externalEventId: `msg_${wamid}`,
          eventType: 'WHATSAPP_INBOUND',
          signatureVerified: options.signatureVerified,
          payloadHash: hash,
          rawPayload: msg,
        });

        if (!wh.inserted) {
          duplicates += 1;
          continue;
        }

        const fromPhone = typeof msg.from === 'string' ? msg.from : undefined;
        const contactMatch =
          contacts.find((c) => c.wa_id === fromPhone) || contacts[0] || {};
        const bsuid =
          (typeof msg.from_bsuid === 'string' && msg.from_bsuid) ||
          (typeof contactMatch.user_id === 'string' && contactMatch.user_id) ||
          (typeof contactMatch.bsuid === 'string' && contactMatch.bsuid) ||
          undefined;
        const profileObj = (contactMatch.profile || {}) as Record<string, unknown>;
        const contactName =
          typeof profileObj.name === 'string' ? profileObj.name : undefined;

        const { customer } = await resolveOrCreateCustomer(db, {
          fullName: contactName,
          phone: fromPhone,
          bsuid: bsuid || (fromPhone ? undefined : `wa_unknown_${wamid}`),
          leadSource: 'whatsapp_business',
        });

        const textObj = (msg.text || {}) as Record<string, unknown>;
        const bodyText =
          (typeof textObj.body === 'string' && textObj.body) ||
          `[WhatsApp ${String(msg.type || 'message')}]`;

        let ticket = await db.findOpenWhatsAppTicketByCustomer(String(customer.id));
        if (!ticket) {
          ticket = await db.createTicket({
            customer_id: customer.id,
            subject: `WhatsApp Inquiry — ${customer.full_name}`,
            description: bodyText,
            channel: 'WHATSAPP',
            category: 'WhatsApp Conversation',
            status: 'NEW',
            whatsapp_conversation_id: bsuid || fromPhone || wamid,
            what_customer_asked: bodyText,
            customer_requirement: bodyText,
            unread_customer_reply: true,
          });

          const managers = await db.listStaffByRoles(['ADMIN', 'SUPPORT_MANAGER']);
          if (managers.length) {
            await db.insertNotifications(
              managers.map((m) => ({
                recipient_user_id: m.id,
                ticket_id: ticket!.id,
                notification_type: 'NEW_WHATSAPP_TICKET',
                title: `New WhatsApp Ticket ${ticket!.ticket_number}`,
                message: `${customer.full_name}: ${bodyText.slice(0, 120)}`,
              }))
            );
          }
        } else if (ticket.assigned_to) {
          await db.insertNotifications([
            {
              recipient_user_id: ticket.assigned_to,
              ticket_id: ticket.id,
              notification_type: 'CUSTOMER_REPLY',
              title: `WhatsApp Reply on ${ticket.ticket_number}`,
              message: `${customer.full_name}: ${bodyText.slice(0, 120)}`,
            },
          ]);
        }

        await db.insertTicketMessage({
          ticket_id: ticket.id,
          sender_type: 'CUSTOMER',
          sender_identity: fromPhone || bsuid || String(customer.full_name),
          direction: 'INBOUND',
          channel: 'WHATSAPP',
          message_body: bodyText,
          provider: 'whatsapp_business',
          provider_message_id: wamid,
          provider_thread_id: bsuid || fromPhone || wamid,
          delivery_status: 'RECEIVED',
          is_automated: false,
        });

        if (wh.id) await db.updateWebhookEvent(wh.id, 'PROCESSED');
        processedMessages += 1;
      }

      for (const st of statuses) {
        const wamid = String(st.id || '');
        const stateRaw = String(st.status || '').toUpperCase();
        if (!wamid || !stateRaw) continue;
        const mapped =
          stateRaw === 'READ'
            ? 'READ'
            : stateRaw === 'DELIVERED'
            ? 'DELIVERED'
            : stateRaw === 'SENT'
            ? 'SENT'
            : stateRaw === 'FAILED'
            ? 'FAILED'
            : 'ACCEPTED';

        const errMsg = Array.isArray(st.errors) && st.errors[0]
          ? String((st.errors[0] as Record<string, unknown>).title || 'WhatsApp delivery error')
          : null;

        await db.updateTicketMessageByProviderId('whatsapp_business', wamid, {
          delivery_status: mapped,
          delivered_at: mapped === 'DELIVERED' || mapped === 'READ' ? new Date().toISOString() : null,
          delivery_error: errMsg,
        });
        processedStatuses += 1;
      }
    }
  }

  await db.updateIntegrationStatus('whatsapp_business', {
    last_event_at: new Date().toISOString(),
    last_sync_at: new Date().toISOString(),
  });

  return { ok: true, processedMessages, processedStatuses, duplicates };
}

export async function dispatchTicketReply(
  db: CrmDbGateway,
  actor: { id: string; full_name: string; email: string; role: string },
  emailAdapter: UnifiedEmailAdapter,
  waAdapter: WhatsAppBusinessAdapter,
  input: {
    ticketId: string;
    channel: 'EMAIL' | 'WHATSAPP' | 'PHONE' | 'MANUAL';
    recipient: string;
    subject?: string;
    bodyText: string;
    threadId?: string;
    templateName?: string;
  }
): Promise<{
  ok: boolean;
  configured: boolean;
  deliveryStatus: string;
  messageId?: string;
  jobId?: string;
  error?: string;
}> {
  const ticket = await db.getTicketById(input.ticketId);
  if (!ticket) {
    return { ok: false, configured: true, deliveryStatus: 'FAILED', error: 'Ticket not found.' };
  }

  if (actor.role === 'SUPPORT_AGENT' && ticket.assigned_to !== actor.id) {
    return {
      ok: false,
      configured: true,
      deliveryStatus: 'FAILED',
      error: 'Unauthorized: ticket is not assigned to you.',
    };
  }

  if (!input.bodyText.trim()) {
    return { ok: false, configured: true, deliveryStatus: 'FAILED', error: 'Message body is required.' };
  }

  // Phone or manual offline discussion logs record directly as verified human log
  if (input.channel === 'PHONE' || input.channel === 'MANUAL') {
    const { row } = await db.insertTicketMessage({
      ticket_id: ticket.id,
      sender_type: 'AGENT',
      sender_user_id: actor.id,
      sender_identity: `${actor.full_name} (${actor.email})`,
      direction: 'OUTBOUND',
      channel: input.channel,
      subject: input.subject || `${input.channel} Discussion Log`,
      message_body: input.bodyText.trim(),
      delivery_status: 'SENT',
      is_automated: false,
      sent_at: new Date().toISOString(),
    });
    return { ok: true, configured: true, deliveryStatus: 'SENT', messageId: String(row.id) };
  }

  if (input.channel === 'WHATSAPP') {
    const waStatus = waAdapter.getStatus();
    if (!waStatus.configured) {
      return {
        ok: false,
        configured: false,
        deliveryStatus: 'NOT_CONNECTED',
        error: `WhatsApp Business Platform is NOT CONNECTED (Missing: ${waStatus.missing.join(', ')}).`,
      };
    }

    const { row: msgRow } = await db.insertTicketMessage({
      ticket_id: ticket.id,
      sender_type: 'AGENT',
      sender_user_id: actor.id,
      sender_identity: actor.email,
      direction: 'OUTBOUND',
      channel: 'WHATSAPP',
      message_body: input.bodyText.trim(),
      provider: 'whatsapp_business',
      delivery_status: 'QUEUED',
      is_automated: false,
    });

    const jobRow = await db.insertOutboundJob({
      job_type: 'WHATSAPP_MESSAGE',
      channel: 'WHATSAPP',
      ticket_id: ticket.id,
      message_id: msgRow.id,
      recipient: input.recipient,
      payload: { bodyText: input.bodyText.trim(), templateName: input.templateName },
      payload_reference: String(ticket.ticket_number),
      status: 'SENDING',
      idempotency_key: `WA_MSG_${msgRow.id}`,
      created_by: actor.id,
    });

    const res = await waAdapter.sendMessage({
      toPhone: /^\d+$/.test(input.recipient.replace(/\D/g, '')) && input.recipient.replace(/\D/g, '').length >= 7
        ? input.recipient
        : undefined,
      toBsuid: input.recipient,
      bodyText: input.bodyText.trim(),
      templateName: input.templateName,
    });

    if (res.ok) {
      await db.updateTicketMessageById(String(msgRow.id), {
        delivery_status: res.status,
        provider_message_id: res.providerMessageId,
        sent_at: new Date().toISOString(),
      });
      if (jobRow?.id) {
        await db.updateOutboundJob(String(jobRow.id), {
          status: res.status,
          attempt_count: 1,
          provider_message_id: res.providerMessageId,
        });
      }
      return {
        ok: true,
        configured: true,
        deliveryStatus: res.status,
        messageId: String(msgRow.id),
        jobId: jobRow?.id ? String(jobRow.id) : undefined,
      };
    }

    await db.updateTicketMessageById(String(msgRow.id), {
      delivery_status: 'FAILED',
      delivery_error: res.error,
    });
    if (jobRow?.id) {
      await db.updateOutboundJob(String(jobRow.id), {
        status: 'FAILED',
        attempt_count: 1,
        last_error: res.error,
        next_attempt_at: new Date(Date.now() + 120_000).toISOString(),
      });
    }
    return {
      ok: false,
      configured: res.configured,
      deliveryStatus: 'FAILED',
      messageId: String(msgRow.id),
      jobId: jobRow?.id ? String(jobRow.id) : undefined,
      error: res.error,
    };
  }

  // EMAIL OUTBOUND REPLY
  if (!input.recipient.includes('@')) {
    return {
      ok: false,
      configured: true,
      deliveryStatus: 'FAILED',
      error: 'Customer email address is required for Email reply.',
    };
  }

  const sla = await db.getSlaSettings();
  const formattedSubject =
    input.subject?.trim() || `Re: ${ticket.subject} [${ticket.ticket_number}]`;

  const { row: msgRow } = await db.insertTicketMessage({
    ticket_id: ticket.id,
    sender_type: 'AGENT',
    sender_user_id: actor.id,
    sender_identity: String(sla.support_email || actor.email),
    direction: 'OUTBOUND',
    channel: 'EMAIL',
    subject: formattedSubject,
    message_body: input.bodyText.trim(),
    delivery_status: 'QUEUED',
    is_automated: false,
  });

  const jobRow = await db.insertOutboundJob({
    job_type: 'SUPPORT_EMAIL',
    channel: 'EMAIL',
    ticket_id: ticket.id,
    message_id: msgRow.id,
    recipient: input.recipient,
    payload: {
      subject: formattedSubject,
      text: input.bodyText.trim(),
      threadId: input.threadId || ticket.email_thread_id || undefined,
    },
    payload_reference: String(ticket.ticket_number),
    status: 'SENDING',
    idempotency_key: `SUP_EMAIL_${msgRow.id}`,
    created_by: actor.id,
  });

  const emailRes = await emailAdapter.sendEmail({
    to: [input.recipient],
    replyTo: String(sla.support_email || actor.email),
    subject: formattedSubject,
    text: input.bodyText.trim(),
    threadId: (input.threadId || ticket.email_thread_id || undefined) as string | undefined,
  });

  if (emailRes.ok) {
    await db.updateTicketMessageById(String(msgRow.id), {
      delivery_status: emailRes.status,
      provider: emailRes.provider,
      provider_message_id: emailRes.providerMessageId,
      provider_thread_id: emailRes.providerThreadId,
      sent_at: new Date().toISOString(),
    });
    if (emailRes.providerThreadId && !ticket.email_thread_id) {
      await db.updateTicket(String(ticket.id), { email_thread_id: emailRes.providerThreadId });
    }
    if (jobRow?.id) {
      await db.updateOutboundJob(String(jobRow.id), {
        status: emailRes.status,
        attempt_count: 1,
        provider_message_id: emailRes.providerMessageId,
      });
    }
    return {
      ok: true,
      configured: true,
      deliveryStatus: emailRes.status,
      messageId: String(msgRow.id),
      jobId: jobRow?.id ? String(jobRow.id) : undefined,
    };
  }

  // Explicitly mark FAILED — NEVER mark SENT! Preserve message & outbox job for retry.
  await db.updateTicketMessageById(String(msgRow.id), {
    delivery_status: 'FAILED',
    provider: emailRes.provider,
    delivery_error: emailRes.error,
  });
  if (jobRow?.id) {
    await db.updateOutboundJob(String(jobRow.id), {
      status: 'FAILED',
      attempt_count: 1,
      last_error: emailRes.error,
      next_attempt_at: new Date(Date.now() + 120_000).toISOString(),
    });
  }

  return {
    ok: false,
    configured: emailRes.configured,
    deliveryStatus: 'FAILED',
    messageId: String(msgRow.id),
    jobId: jobRow?.id ? String(jobRow.id) : undefined,
    error: emailRes.error,
  };
}

export async function runSlaAndOutboxWorker(
  db: CrmDbGateway,
  emailAdapter: UnifiedEmailAdapter,
  waAdapter: WhatsAppBusinessAdapter,
  nowIso?: string
): Promise<{
  sla: Record<string, unknown>;
  jobsProcessed: number;
  jobsSucceeded: number;
  jobsFailed: number;
}> {
  const sla = await db.runSlaChecks(nowIso);
  const dueJobs = await db.listDueOutboundJobs(25);
  let jobsSucceeded = 0;
  let jobsFailed = 0;

  for (const job of dueJobs) {
    const payload = (job.payload || {}) as Record<string, unknown>;
    const attempt = Number(job.attempt_count || 0) + 1;
    const maxAttempts = Number(job.max_attempts || 5);

    if (job.channel === 'EMAIL') {
      const subject = String(payload.subject || 'GrowthPulse CRM Notification');
      const text =
        String(payload.text || '') ||
        [
          `Ticket: ${payload.ticket_number || job.payload_reference}`,
          `Customer: ${payload.customer_name || 'N/A'} (${payload.customer_email || 'N/A'})`,
          `Assigned: ${payload.assigned_person || 'Unassigned'}`,
          `Status: ${payload.status || ''}`,
          `Received: ${payload.received_at || ''}`,
          `Elapsed: ${payload.elapsed_minutes || 0} minutes`,
          `Inquiry: ${payload.original_inquiry || payload.next_action || ''}`,
          Array.isArray(payload.missing_fields) && payload.missing_fields.length
            ? `Missing Info: ${payload.missing_fields.join(', ')}`
            : '',
          payload.crm_base_url && payload.ticket_id
            ? `CRM Link: ${payload.crm_base_url}#ticket=${payload.ticket_id}`
            : '',
        ]
          .filter(Boolean)
          .join('\n');

      const extraCc = Array.isArray(payload.extra_recipients)
        ? payload.extra_recipients.filter((x): x is string => typeof x === 'string' && x.includes('@'))
        : [];
      if (typeof payload.cc_support === 'string' && payload.cc_support.includes('@')) {
        extraCc.push(payload.cc_support);
      }

      const res = await emailAdapter.sendEmail({
        to: [String(job.recipient)],
        cc: extraCc.length ? Array.from(new Set(extraCc)) : undefined,
        subject,
        text,
        threadId: typeof payload.threadId === 'string' ? payload.threadId : undefined,
      });

      if (res.ok) {
        jobsSucceeded += 1;
        await db.updateOutboundJob(String(job.id), {
          status: res.status,
          attempt_count: attempt,
          provider_message_id: res.providerMessageId,
          last_error: null,
        });
        if (job.message_id) {
          await db.updateTicketMessageById(String(job.message_id), {
            delivery_status: res.status,
            provider: res.provider,
            provider_message_id: res.providerMessageId,
            sent_at: new Date().toISOString(),
            delivery_error: null,
          });
        }
      } else {
        jobsFailed += 1;
        const backoffMs = Math.min(3600_000, Math.pow(2, attempt) * 60_000);
        await db.updateOutboundJob(String(job.id), {
          status: attempt >= maxAttempts ? 'DEAD_LETTER' : 'FAILED',
          attempt_count: attempt,
          last_error: res.error,
          next_attempt_at: new Date(Date.now() + backoffMs).toISOString(),
        });
        if (job.message_id) {
          await db.updateTicketMessageById(String(job.message_id), {
            delivery_status: 'FAILED',
            delivery_error: res.error,
          });
        }
      }
    } else if (job.channel === 'WHATSAPP') {
      const res = await waAdapter.sendMessage({
        toPhone: String(job.recipient),
        bodyText: typeof payload.bodyText === 'string' ? payload.bodyText : undefined,
        templateName: typeof payload.templateName === 'string' ? payload.templateName : undefined,
      });

      if (res.ok) {
        jobsSucceeded += 1;
        await db.updateOutboundJob(String(job.id), {
          status: res.status,
          attempt_count: attempt,
          provider_message_id: res.providerMessageId,
          last_error: null,
        });
        if (job.message_id) {
          await db.updateTicketMessageById(String(job.message_id), {
            delivery_status: res.status,
            provider_message_id: res.providerMessageId,
            sent_at: new Date().toISOString(),
            delivery_error: null,
          });
        }
      } else {
        jobsFailed += 1;
        const backoffMs = Math.min(3600_000, Math.pow(2, attempt) * 60_000);
        await db.updateOutboundJob(String(job.id), {
          status: attempt >= maxAttempts ? 'DEAD_LETTER' : 'FAILED',
          attempt_count: attempt,
          last_error: res.error,
          next_attempt_at: new Date(Date.now() + backoffMs).toISOString(),
        });
      }
    }
  }

  await db.updateIntegrationStatus('scheduler_cron', {
    connected: true,
    provider_name: 'SLA & Outbox Worker',
    config_completeness: 100,
    last_sync_at: new Date().toISOString(),
    last_event_at: new Date().toISOString(),
  });

  return {
    sla,
    jobsProcessed: dueJobs.length,
    jobsSucceeded,
    jobsFailed,
  };
}
