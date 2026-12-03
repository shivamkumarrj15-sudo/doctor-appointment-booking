import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { runSlaAndOutboxWorker } from '../_shared/crmEngine.ts';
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
    const cronSecret = (Deno.env.get('CRON_WORKER_SECRET') || '').trim();
    const providedCron = (req.headers.get('x-cron-secret') || '').trim();

    let authorized = Boolean(cronSecret && providedCron === cronSecret);
    if (!authorized) {
      const staff = await authenticateStaffRequest(req, supabase);
      if (staff.ok && staff.user.role === 'ADMIN') {
        authorized = true;
      }
    }

    if (!authorized) {
      return jsonResponse({ ok: false, error: 'Admin session or CRON_WORKER_SECRET required.' }, 401);
    }

    const body = (await req.json().catch(() => ({}))) as { nowIso?: string };
    const db = createSupabaseCrmDbGateway(supabase);
    const emailAdapter = createEmailAdapterFromEnv();
    const waAdapter = createWhatsAppAdapterFromEnv();

    const result = await runSlaAndOutboxWorker(db, emailAdapter, waAdapter, body.nowIso);
    return jsonResponse({ ok: true, ...result });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'SLA worker failed' },
      500
    );
  }
});
