import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { processEmailInbound } from '../_shared/crmEngine.ts';
import {
  createEmailAdapterFromEnv,
  createServiceSupabase,
  createSupabaseCrmDbGateway,
} from '../_shared/supabaseDbGateway.ts';

async function fetchGmailToken(): Promise<string> {
  const clientId = Deno.env.get('GMAIL_CLIENT_ID') || '';
  const clientSecret = Deno.env.get('GMAIL_CLIENT_SECRET') || '';
  const refreshToken = Deno.env.get('GMAIL_REFRESH_TOKEN') || '';
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Gmail API OAuth credentials are not configured.');
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || 'Failed fetching Gmail OAuth token.');
  }
  return data.access_token;
}

function decodeBase64UrlUtf8(raw?: string): string {
  if (!raw) return '';
  const norm = raw.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function extractPlainTextFromGmailPayload(payload?: Record<string, unknown>): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && (payload.body as { data?: string })?.data) {
    return decodeBase64UrlUtf8((payload.body as { data?: string }).data);
  }
  const parts = Array.isArray(payload.parts) ? (payload.parts as Array<Record<string, unknown>>) : [];
  for (const part of parts) {
    const text = extractPlainTextFromGmailPayload(part);
    if (text) return text;
  }
  return '';
}

function parseAddressHeader(headerVal: string): { name?: string; email: string } {
  const m = headerVal.match(/^(.*?)<([^>]+)>$/);
  if (m) {
    return {
      name: m[1].replace(/^"|"$/g, '').trim() || undefined,
      email: m[2].trim().toLowerCase(),
    };
  }
  return { email: headerVal.trim().toLowerCase() };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const supabase = createServiceSupabase();
  const db = createSupabaseCrmDbGateway(supabase);
  const emailAdapter = createEmailAdapterFromEnv();

  try {
    const rawBody = await req.text();
    const expectedSecret = (Deno.env.get('EMAIL_WEBHOOK_SECRET') || '').trim();
    const providedSecret = (req.headers.get('x-webhook-secret') || '').trim();
    const url = new URL(req.url);
    const queryToken = url.searchParams.get('token') || '';

    const parsed = JSON.parse(rawBody || '{}') as Record<string, unknown>;

    // Case A: Google Cloud Pub/Sub Push for Gmail Watch
    if (parsed.message && typeof parsed.message === 'object') {
      const pubsubSecret = Deno.env.get('GMAIL_PUBSUB_TOKEN') || expectedSecret;
      if (pubsubSecret && queryToken !== pubsubSecret && providedSecret !== pubsubSecret) {
        return jsonResponse({ ok: false, error: 'Unauthorized Pub/Sub token' }, 401);
      }

      const accessToken = await fetchGmailToken();
      const supportEmail = (Deno.env.get('GMAIL_USER_EMAIL') || '').toLowerCase();

      // Synchronize recent inbox + recent SENT messages so replies outside CRM also appear when linked
      const listRes = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=newer_than:2d',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const listData = (await listRes.json()) as { messages?: Array<{ id: string }> };
      const msgIds = listData.messages || [];
      let synced = 0;
      let duplicates = 0;

      for (const m of msgIds) {
        const msgRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (!msgRes.ok) continue;
        const msgData = (await msgRes.json()) as {
          id: string;
          threadId?: string;
          labelIds?: string[];
          snippet?: string;
          payload?: {
            headers?: Array<{ name: string; value: string }>;
          };
        };

        const headers = msgData.payload?.headers || [];
        const getHeader = (name: string) =>
          headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

        const fromParsed = parseAddressHeader(getHeader('From'));
        const toParsed = parseAddressHeader(getHeader('To'));
        const subject = getHeader('Subject') || 'Support Email';
        const bodyText =
          extractPlainTextFromGmailPayload(msgData.payload as Record<string, unknown>) ||
          msgData.snippet ||
          '';

        const isSent = Boolean(msgData.labelIds?.includes('SENT') || (supportEmail && fromParsed.email === supportEmail));
        const counterparty = isSent ? toParsed : fromParsed;
        if (!counterparty.email || counterparty.email === supportEmail) continue;

        const res = await processEmailInbound(
          db,
          {
            provider: 'gmail_api',
            externalEventId: `gmail_${msgData.id}`,
            providerMessageId: msgData.id,
            providerThreadId: msgData.threadId,
            senderEmail: counterparty.email,
            senderName: counterparty.name,
            subject,
            bodyText,
            isSentExternal: isSent,
            signatureVerified: true,
          },
          emailAdapter
        );
        if (res.duplicate) duplicates += 1;
        else synced += 1;
      }

      await db.updateIntegrationStatus('support_email', {
        connected: true,
        provider_name: 'Gmail API + Pub/Sub',
        config_completeness: 100,
        last_sync_at: new Date().toISOString(),
        last_event_at: new Date().toISOString(),
        last_error: null,
      });

      return jsonResponse({ ok: true, mode: 'gmail_pubsub_sync', synced, duplicates });
    }

    // Case B: Generic Verified Email Inbound Webhook (Resend Inbound / Mailgun / Postmark / Custom SMTP Relay)
    if (!expectedSecret || (providedSecret !== expectedSecret && queryToken !== expectedSecret)) {
      return jsonResponse(
        {
          ok: false,
          error: expectedSecret
            ? 'Unauthorized webhook secret.'
            : 'EMAIL_WEBHOOK_SECRET not configured on server.',
        },
        expectedSecret ? 401 : 424
      );
    }

    const sender = parseAddressHeader(String(parsed.from || parsed.senderEmail || ''));
    if (!sender.email) {
      return jsonResponse({ ok: false, error: 'Missing sender email.' }, 400);
    }

    const result = await processEmailInbound(
      db,
      {
        provider: String(parsed.provider || 'email_webhook'),
        externalEventId: String(parsed.eventId || parsed.messageId || `${sender.email}_${parsed.subject}`),
        providerMessageId: String(parsed.messageId || parsed.eventId || `msg_${Date.now()}`),
        providerThreadId: parsed.threadId ? String(parsed.threadId) : undefined,
        senderEmail: sender.email,
        senderName: (parsed.senderName ? String(parsed.senderName) : undefined) || sender.name,
        subject: String(parsed.subject || 'Inbound Email'),
        bodyText: String(parsed.text || parsed.bodyText || ''),
        isSentExternal: Boolean(parsed.isSentExternal),
        signatureVerified: true,
      },
      emailAdapter
    );

    return jsonResponse(result, 200);
  } catch (err) {
    await db.updateIntegrationStatus('webhooks', {
      last_error: err instanceof Error ? err.message : 'Email webhook failure',
    });
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Email webhook failure' },
      500
    );
  }
});
