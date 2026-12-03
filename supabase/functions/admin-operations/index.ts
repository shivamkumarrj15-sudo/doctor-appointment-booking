import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { resolveEmailProviderStatus } from '../_shared/emailAdapter.ts';
import { resolveWhatsAppStatus } from '../_shared/whatsappAdapter.ts';
import {
  authenticateStaffRequest,
  createEmailAdapterFromEnv,
  createServiceSupabase,
  createSupabaseCrmDbGateway,
  createWhatsAppAdapterFromEnv,
} from '../_shared/supabaseDbGateway.ts';
import { runSlaAndOutboxWorker } from '../_shared/crmEngine.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  try {
    const supabase = createServiceSupabase();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = String(body.action || '');

    // Secure First-Admin Bootstrap (only succeeds when ZERO active ADMIN accounts exist AND BOOTSTRAP_ADMIN_SECRET matches)
    if (action === 'bootstrap_first_admin') {
      const expectedToken = (Deno.env.get('BOOTSTRAP_ADMIN_SECRET') || '').trim();
      const providedToken = String(body.bootstrapSecret || '').trim();
      if (!expectedToken || providedToken !== expectedToken) {
        return jsonResponse({ ok: false, error: 'Invalid bootstrap setup secret.' }, 401);
      }

      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'ADMIN');

      if ((count || 0) > 0) {
        return jsonResponse(
          { ok: false, error: 'An Admin account already exists. Use Admin Console to invite additional users.' },
          409
        );
      }

      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const fullName = String(body.fullName || 'Predator Admin').trim();
      if (!email || password.length < 10) {
        return jsonResponse({ ok: false, error: 'Valid email and password (min 10 chars) required.' }, 400);
      }

      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (createErr || !created.user) {
        return jsonResponse({ ok: false, error: createErr?.message || 'Failed creating Auth user.' }, 400);
      }

      const { error: profErr } = await supabase.from('profiles').insert({
        id: created.user.id,
        full_name: fullName,
        email,
        role: 'ADMIN',
        active: true,
      });
      if (profErr) {
        return jsonResponse({ ok: false, error: profErr.message }, 500);
      }
      return jsonResponse({ ok: true, userId: created.user.id, email, role: 'ADMIN' });
    }

    // All remaining actions strictly require authenticated ADMIN
    const auth = await authenticateStaffRequest(req, supabase);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, auth.status);
    }
    if (auth.user.role !== 'ADMIN') {
      return jsonResponse({ ok: false, error: 'Forbidden: ADMIN role required.' }, 403);
    }

    const db = createSupabaseCrmDbGateway(supabase);
    const emailAdapter = createEmailAdapterFromEnv();
    const waAdapter = createWhatsAppAdapterFromEnv();

    if (action === 'sync_integration_health') {
      const emailStatus = resolveEmailProviderStatus({
        resendApiKey: Deno.env.get('RESEND_API_KEY') || undefined,
        gmailClientId: Deno.env.get('GMAIL_CLIENT_ID') || undefined,
        gmailClientSecret: Deno.env.get('GMAIL_CLIENT_SECRET') || undefined,
        gmailRefreshToken: Deno.env.get('GMAIL_REFRESH_TOKEN') || undefined,
        gmailUserEmail: Deno.env.get('GMAIL_USER_EMAIL') || undefined,
        supportFromEmail: Deno.env.get('SUPPORT_FROM_EMAIL') || undefined,
        smtpRelayUrl: Deno.env.get('SMTP_RELAY_URL') || undefined,
      });
      const waStatus = resolveWhatsAppStatus({
        accessToken: Deno.env.get('WHATSAPP_ACCESS_TOKEN') || undefined,
        phoneNumberId: Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') || undefined,
        verifyToken: Deno.env.get('WHATSAPP_VERIFY_TOKEN') || undefined,
        appSecret: Deno.env.get('WHATSAPP_APP_SECRET') || undefined,
      });
      const cronConfigured = Boolean(Deno.env.get('CRON_WORKER_SECRET'));
      const webhookSecretConfigured = Boolean(Deno.env.get('EMAIL_WEBHOOK_SECRET') || waStatus.webhookReady);

      await db.updateIntegrationStatus('support_email', {
        connected: emailStatus.configured,
        provider_name: emailStatus.provider,
        config_completeness: emailStatus.completeness,
        last_sync_at: new Date().toISOString(),
        details: { missing: emailStatus.missing },
      });
      await db.updateIntegrationStatus('admin_email', {
        connected: emailStatus.configured,
        provider_name: emailStatus.provider,
        config_completeness: emailStatus.completeness,
        last_sync_at: new Date().toISOString(),
        details: { missing: emailStatus.missing },
      });
      await db.updateIntegrationStatus('whatsapp_business', {
        connected: waStatus.configured,
        provider_name: waStatus.configured ? 'Meta Cloud API' : 'Meta Cloud API (Not Connected)',
        config_completeness: waStatus.completeness,
        last_sync_at: new Date().toISOString(),
        details: { missing: waStatus.missing, webhookReady: waStatus.webhookReady },
      });
      await db.updateIntegrationStatus('webhooks', {
        connected: webhookSecretConfigured,
        provider_name: webhookSecretConfigured ? 'Edge Functions' : 'Not Connected',
        config_completeness: webhookSecretConfigured ? 100 : 0,
        last_sync_at: new Date().toISOString(),
      });
      await db.updateIntegrationStatus('scheduler_cron', {
        connected: cronConfigured,
        provider_name: 'pg_cron / Edge Worker',
        config_completeness: cronConfigured ? 100 : 50,
        last_sync_at: new Date().toISOString(),
      });

      const { data: rows } = await supabase.from('integration_status').select('*').order('integration_key');
      return jsonResponse({ ok: true, integrations: rows || [] });
    }

    if (action === 'invite_staff') {
      const email = String(body.email || '').trim().toLowerCase();
      const fullName = String(body.fullName || '').trim();
      const role = String(body.role || 'SUPPORT_AGENT');
      const tempPassword = String(body.password || '');

      if (!email || !fullName || !['ADMIN', 'SUPPORT_MANAGER', 'SUPPORT_AGENT'].includes(role)) {
        return jsonResponse({ ok: false, error: 'Valid name, email, and role required.' }, 400);
      }

      let userId: string | undefined;
      if (tempPassword.length >= 8) {
        const { data: created, error } = await supabase.auth.admin.createUser({
          email,
          password: tempPassword,
          email_confirm: true,
          user_metadata: { full_name: fullName },
        });
        if (error || !created.user) {
          return jsonResponse({ ok: false, error: error?.message || 'Create user failed' }, 400);
        }
        userId = created.user.id;
      } else {
        const { data: invited, error } = await supabase.auth.admin.inviteUserByEmail(email, {
          data: { full_name: fullName },
        });
        if (error || !invited.user) {
          return jsonResponse({ ok: false, error: error?.message || 'Invite failed' }, 400);
        }
        userId = invited.user.id;
      }

      const { error: profErr } = await supabase.from('profiles').upsert({
        id: userId,
        full_name: fullName,
        email,
        role,
        active: true,
      });
      if (profErr) {
        return jsonResponse({ ok: false, error: profErr.message }, 500);
      }
      return jsonResponse({ ok: true, userId, email, role });
    }

    if (action === 'retry_outbound_job') {
      const jobId = String(body.jobId || '').trim();
      if (!jobId) {
        return jsonResponse({ ok: false, error: 'jobId is required.' }, 400);
      }
      await supabase
        .from('outbound_jobs')
        .update({ status: 'QUEUED', next_attempt_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('id', jobId);

      const workerRes = await runSlaAndOutboxWorker(db, emailAdapter, waAdapter);
      const { data: updatedJob } = await supabase.from('outbound_jobs').select('*').eq('id', jobId).maybeSingle();
      return jsonResponse({ ok: true, job: updatedJob, worker: workerRes });
    }

    if (action === 'test_email_connection') {
      const target = String(body.recipient || auth.user.email).trim();
      const sendRes = await emailAdapter.sendEmail({
        to: [target],
        subject: '[Predator CRM] Integration Verification Test',
        text: `This confirms your server email provider (${emailAdapter.getStatus().provider}) can dispatch CRM emails.`,
      });
      await db.updateIntegrationStatus('support_email', {
        connected: sendRes.ok,
        provider_name: sendRes.provider,
        last_sync_at: new Date().toISOString(),
        last_event_at: sendRes.ok ? new Date().toISOString() : undefined,
        last_error: sendRes.error || null,
      });
      return jsonResponse(sendRes, sendRes.ok ? 200 : 424);
    }

    if (action === 'generate_ad_visual') {
      const apiKey = (Deno.env.get('GEMINI_API_KEY') || '').trim();
      if (!apiKey) {
        return jsonResponse(
          { ok: false, error: 'GEMINI_API_KEY is not configured in Supabase Edge Function secrets.' },
          424
        );
      }
      const topic = String(body.topic || '').trim();
      const businessDetails = String(body.businessDetails || '').trim();
      const adGoal = String(body.adGoal || '').trim();
      if (!topic) {
        return jsonResponse({ ok: false, error: 'topic is required' }, 400);
      }
      const prompt = [
        `Design a sharp 16:9 digital agency promotional visual for "${topic}".`,
        businessDetails ? `Business context: ${businessDetails}.` : '',
        adGoal ? `Offer focus: ${adGoal}.` : '',
        'Modern dark agency aesthetic with left contrast area for text overlay, zero distorted text.',
      ]
        .filter(Boolean)
        .join(' ');

      const gRes = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: '16:9' } },
          }),
        }
      );
      const gData = (await gRes.json()) as {
        error?: { message?: string };
        candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> } }>;
      };
      if (!gRes.ok) {
        return jsonResponse({ ok: false, error: gData.error?.message || `Gemini HTTP ${gRes.status}` }, gRes.status);
      }
      const part = (gData.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
      if (!part?.inlineData?.data) {
        return jsonResponse({ ok: false, error: 'Gemini returned no image payload.' }, 502);
      }
      return jsonResponse({
        ok: true,
        imageDataUrl: `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`,
      });
    }

    return jsonResponse({ ok: false, error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : 'Admin operation failed' },
      500
    );
  }
});
