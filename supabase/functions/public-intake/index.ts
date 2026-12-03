import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { processPublicIntake } from '../_shared/crmEngine.ts';
import {
  createEmailAdapterFromEnv,
  createServiceSupabase,
  createSupabaseCrmDbGateway,
} from '../_shared/supabaseDbGateway.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  try {
    const body = await req.json();
    const supabase = createServiceSupabase();
    const db = createSupabaseCrmDbGateway(supabase);
    const emailAdapter = createEmailAdapterFromEnv();

    const forwardedFor = req.headers.get('x-forwarded-for') || '';
    const clientIp = forwardedFor.split(',')[0].trim() || 'unknown-client';

    const result = await processPublicIntake(
      db,
      emailAdapter,
      {
        name: body.name,
        email: body.email,
        phone: body.phone,
        companyName: body.companyName,
        selectedServices: body.selectedServices,
        selectedPlan: body.selectedPlan,
        requirements: body.requirements,
        category: body.category,
        isComplaint: Boolean(body.isComplaint),
        channel: body.channel === 'WEBSITE_WHATSAPP' ? 'WEBSITE_WHATSAPP' : 'WEBSITE_EMAIL',
        notes: body.notes,
        timeSpentOnSiteSec: body.timeSpentOnSiteSec,
        privacyConsentAccepted: Boolean(body.privacyConsentAccepted),
        turnstileToken: body.turnstileToken,
        honeypot: body.honeypot,
        clientIp,
      },
      {
        turnstileSecret: Deno.env.get('TURNSTILE_SECRET_KEY') || undefined,
      }
    );

    return jsonResponse(result, result.statusCode);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Intake processing failed' },
      500
    );
  }
});
