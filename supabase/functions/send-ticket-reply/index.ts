import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { dispatchTicketReply } from '../_shared/crmEngine.ts';
import {
  authenticateStaffRequest,
  createEmailAdapterFromEnv,
  createServiceSupabase,
  createSupabaseCrmDbGateway,
  createWhatsAppAdapterFromEnv,
} from '../_shared/supabaseDbGateway.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  try {
    const supabase = createServiceSupabase();
    const auth = await authenticateStaffRequest(req, supabase);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, auth.status);
    }

    const body = await req.json();
    const db = createSupabaseCrmDbGateway(supabase);
    const emailAdapter = createEmailAdapterFromEnv();
    const waAdapter = createWhatsAppAdapterFromEnv();

    const result = await dispatchTicketReply(db, auth.user, emailAdapter, waAdapter, {
      ticketId: String(body.ticketId || ''),
      channel: body.channel || 'EMAIL',
      recipient: String(body.recipient || ''),
      subject: body.subject ? String(body.subject) : undefined,
      bodyText: String(body.bodyText || ''),
      threadId: body.threadId ? String(body.threadId) : undefined,
      templateName: body.templateName ? String(body.templateName) : undefined,
    });

    return jsonResponse(result, result.ok ? 200 : result.configured ? 502 : 424);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Failed sending ticket reply' },
      500
    );
  }
});
