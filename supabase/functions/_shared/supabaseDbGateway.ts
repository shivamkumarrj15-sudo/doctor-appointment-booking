import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { UnifiedEmailAdapter } from './emailAdapter.ts';
import { WhatsAppBusinessAdapter } from './whatsappAdapter.ts';
import type { CrmDbGateway, DbRow } from './crmEngine.ts';

export function createServiceSupabase(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in Edge Function environment.');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function authenticateStaffRequest(
  req: Request,
  supabase: SupabaseClient
): Promise<{
  ok: true;
  user: { id: string; full_name: string; email: string; role: string };
} | { ok: false; status: number; error: string }> {
  const authHeader = req.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return { ok: false, status: 401, error: 'Missing Authorization Bearer token.' };
  }

  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userData?.user) {
    return { ok: false, status: 401, error: userErr?.message || 'Invalid or expired session token.' };
  }

  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, active')
    .eq('id', userData.user.id)
    .maybeSingle();

  if (profErr || !profile || !profile.active) {
    return { ok: false, status: 403, error: 'Active staff profile required.' };
  }

  return {
    ok: true,
    user: {
      id: String(profile.id),
      full_name: String(profile.full_name),
      email: String(profile.email),
      role: String(profile.role),
    },
  };
}

export function createEmailAdapterFromEnv(): UnifiedEmailAdapter {
  return new UnifiedEmailAdapter({
    resendApiKey: Deno.env.get('RESEND_API_KEY') || undefined,
    gmailClientId: Deno.env.get('GMAIL_CLIENT_ID') || undefined,
    gmailClientSecret: Deno.env.get('GMAIL_CLIENT_SECRET') || undefined,
    gmailRefreshToken: Deno.env.get('GMAIL_REFRESH_TOKEN') || undefined,
    gmailUserEmail: Deno.env.get('GMAIL_USER_EMAIL') || undefined,
    gmailSecretAvailable: Boolean(Deno.env.get('GMAIL_CLIENT_SECRET')),
    smtpRelayUrl: Deno.env.get('SMTP_RELAY_URL') || undefined,
    smtpRelaySecret: Deno.env.get('SMTP_RELAY_SECRET') || undefined,
    smtpHost: Deno.env.get('SMTP_HOST') || 'smtp.gmail.com',
    smtpPort: Number(Deno.env.get('SMTP_PORT') || 465),
    smtpUser: Deno.env.get('SMTP_USER') || undefined,
    smtpPass: Deno.env.get('SMTP_PASS') || undefined,
    supportFromEmail: Deno.env.get('SUPPORT_FROM_EMAIL') || Deno.env.get('SMTP_USER') || undefined,
    supportFromName: Deno.env.get('SUPPORT_FROM_NAME') || 'GrowthPulse Support Desk',
  });
}

export function createWhatsAppAdapterFromEnv(): WhatsAppBusinessAdapter {
  return new WhatsAppBusinessAdapter({
    accessToken: Deno.env.get('WHATSAPP_ACCESS_TOKEN') || undefined,
    phoneNumberId: Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') || undefined,
    verifyToken: Deno.env.get('WHATSAPP_VERIFY_TOKEN') || undefined,
    appSecret: Deno.env.get('WHATSAPP_APP_SECRET') || undefined,
    businessAccountId: Deno.env.get('WHATSAPP_BUSINESS_ACCOUNT_ID') || undefined,
  });
}

export function createSupabaseCrmDbGateway(client: SupabaseClient): CrmDbGateway {
  return {
    async findCustomerByNormalizedEmail(email) {
      const { data } = await client
        .from('customers')
        .select('*')
        .eq('normalized_email', email)
        .maybeSingle();
      return (data as DbRow) || null;
    },
    async findCustomerByNormalizedPhone(phone) {
      const { data } = await client
        .from('customers')
        .select('*')
        .eq('normalized_phone', phone)
        .maybeSingle();
      return (data as DbRow) || null;
    },
    async findCustomerByChannel(channelType, normalizedIdentity) {
      const { data } = await client
        .from('customer_channels')
        .select('customer:customers(*)')
        .eq('channel_type', channelType)
        .eq('normalized_identity', normalizedIdentity)
        .maybeSingle();
      const rec = data as { customer?: DbRow } | null;
      return rec?.customer || null;
    },
    async insertCustomer(input) {
      const { data, error } = await client
        .from('customers')
        .insert({
          full_name: input.fullName,
          email: input.email || null,
          phone: input.phone || null,
          company_name: input.companyName || '',
          lead_source: input.leadSource,
        })
        .select('*')
        .single();
      if (error) throw error;
      return data as DbRow;
    },
    async updateCustomer(id, patch) {
      const { data, error } = await client
        .from('customers')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data as DbRow;
    },
    async upsertCustomerChannel(input) {
      const { error } = await client
        .from('customer_channels')
        .upsert(
          {
            customer_id: input.customerId,
            channel_type: input.channelType,
            external_identity: input.externalIdentity,
            normalized_identity: input.normalizedIdentity,
            display_label: input.displayLabel,
            verified: Boolean(input.verified),
          },
          { onConflict: 'channel_type,normalized_identity', ignoreDuplicates: true }
        );
      if (error) throw error;
    },

    async createTicket(input) {
      const { data, error } = await client.from('tickets').insert(input).select('*').single();
      if (error) throw error;
      return data as DbRow;
    },
    async getTicketById(ticketId) {
      const { data } = await client.from('tickets').select('*').eq('id', ticketId).maybeSingle();
      return (data as DbRow) || null;
    },
    async findTicketByNumber(ticketNumber) {
      const { data } = await client
        .from('tickets')
        .select('*')
        .eq('ticket_number', ticketNumber)
        .maybeSingle();
      return (data as DbRow) || null;
    },
    async findTicketByEmailThread(threadId) {
      const { data } = await client
        .from('tickets')
        .select('*')
        .eq('email_thread_id', threadId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return (data as DbRow) || null;
    },
    async findOpenWhatsAppTicketByCustomer(customerId) {
      const { data } = await client
        .from('tickets')
        .select('*')
        .eq('customer_id', customerId)
        .in('channel', ['WHATSAPP', 'WEBSITE_WHATSAPP'])
        .not('status', 'in', '("RESOLVED","CLOSED")')
        .order('last_activity_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return (data as DbRow) || null;
    },
    async updateTicket(ticketId, patch) {
      const { data, error } = await client
        .from('tickets')
        .update(patch)
        .eq('id', ticketId)
        .select('*')
        .single();
      if (error) throw error;
      return data as DbRow;
    },

    async insertTicketMessage(input) {
      const { data, error } = await client.from('ticket_messages').insert(input).select('*').single();
      if (error) {
        if (error.code === '23505') {
          const { data: existing } = await client
            .from('ticket_messages')
            .select('*')
            .eq('provider', input.provider)
            .eq('provider_message_id', input.provider_message_id)
            .maybeSingle();
          return { row: (existing as DbRow) || input, duplicate: true };
        }
        throw error;
      }
      return { row: data as DbRow, duplicate: false };
    },
    async updateTicketMessageById(id, patch) {
      const { error } = await client.from('ticket_messages').update(patch).eq('id', id);
      if (error) throw error;
    },
    async updateTicketMessageByProviderId(provider, providerMessageId, patch) {
      await client
        .from('ticket_messages')
        .update(patch)
        .eq('provider', provider)
        .eq('provider_message_id', providerMessageId);
    },

    async insertWebhookEvent(input) {
      const { data, error } = await client
        .from('webhook_events')
        .insert({
          provider: input.provider,
          external_event_id: input.externalEventId,
          event_type: input.eventType,
          signature_verified: input.signatureVerified,
          payload_hash: input.payloadHash,
          raw_payload: input.rawPayload,
          processing_status: 'RECEIVED',
        })
        .select('id')
        .single();

      if (error) {
        if (error.code === '23505') return { inserted: false };
        throw error;
      }
      return { inserted: true, id: String((data as DbRow).id) };
    },
    async updateWebhookEvent(id, status, errorMessage) {
      await client
        .from('webhook_events')
        .update({
          processing_status: status,
          error_message: errorMessage || null,
          processed_at: new Date().toISOString(),
        })
        .eq('id', id);
    },

    async insertOutboundJob(input) {
      const { data, error } = await client
        .from('outbound_jobs')
        .insert(input)
        .select('*')
        .maybeSingle();
      if (error && error.code !== '23505') throw error;
      return (data as DbRow) || null;
    },
    async updateOutboundJob(id, patch) {
      await client
        .from('outbound_jobs')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id);
    },
    async listDueOutboundJobs(limit) {
      const { data } = await client
        .from('outbound_jobs')
        .select('*')
        .in('status', ['QUEUED', 'FAILED'])
        .lte('next_attempt_at', new Date().toISOString())
        .order('next_attempt_at', { ascending: true })
        .limit(limit);
      return (data as DbRow[]) || [];
    },

    async listStaffByRoles(roles) {
      const { data } = await client
        .from('profiles')
        .select('id, full_name, email, role')
        .in('role', roles)
        .eq('active', true);
      return (data as DbRow[]) || [];
    },
    async insertNotifications(rows) {
      if (!rows.length) return;
      await client.from('notifications').insert(rows);
    },
    async getSlaSettings() {
      const { data } = await client.from('sla_settings').select('*').eq('id', 1).maybeSingle();
      return (data as DbRow) || {};
    },
    async runSlaChecks(nowIso) {
      const { data, error } = await client.rpc('process_sla_checks', {
        p_now: nowIso || new Date().toISOString(),
      });
      if (error) throw error;
      return (data as Record<string, unknown>) || {};
    },
    async recordIntakeRateHit(ipHash) {
      await client.from('intake_rate_limits').insert({ ip_hash: ipHash });
      const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const { count } = await client
        .from('intake_rate_limits')
        .select('*', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', tenMinAgo);
      return count || 0;
    },
    async updateIntegrationStatus(key, patch) {
      await client
        .from('integration_status')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('integration_key', key);
    },
  };
}
