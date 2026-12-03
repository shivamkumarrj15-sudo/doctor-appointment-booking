import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { processWhatsAppWebhookPayload } from '../_shared/crmEngine.ts';
import {
  createServiceSupabase,
  createSupabaseCrmDbGateway,
} from '../_shared/supabaseDbGateway.ts';
import { verifyMetaWebhookSignature } from '../_shared/whatsappAdapter.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const verifyToken = (Deno.env.get('WHATSAPP_VERIFY_TOKEN') || '').trim();
  const appSecret = (Deno.env.get('WHATSAPP_APP_SECRET') || '').trim();

  // Official Meta Webhook Verification Handshake
  if (req.method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    if (!verifyToken) {
      return jsonResponse(
        { ok: false, configured: false, error: 'WHATSAPP_VERIFY_TOKEN is not configured.' },
        424
      );
    }

    if (mode === 'subscribe' && token === verifyToken && challenge) {
      return new Response(challenge, { status: 200, headers: corsHeaders });
    }
    return new Response('Forbidden', { status: 403, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  if (!appSecret) {
    return jsonResponse(
      { ok: false, configured: false, error: 'WHATSAPP_APP_SECRET is not configured on server.' },
      424
    );
  }

  const rawBody = await req.text();
  const signatureHeader = req.headers.get('x-hub-signature-256');
  const signatureOk = await verifyMetaWebhookSignature(rawBody, signatureHeader, appSecret);
  if (!signatureOk) {
    return jsonResponse({ ok: false, error: 'Invalid Meta X-Hub-Signature-256 signature.' }, 401);
  }

  try {
    const payload = JSON.parse(rawBody || '{}') as Record<string, unknown>;
    const supabase = createServiceSupabase();
    const db = createSupabaseCrmDbGateway(supabase);

    const summary = await processWhatsAppWebhookPayload(db, payload, {
      signatureVerified: true,
    });
    return jsonResponse(summary, 200);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'WhatsApp webhook failure' },
      500
    );
  }
});
