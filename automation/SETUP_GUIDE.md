# GrowthPulse Digital Systems — Central CRM, Email, WhatsApp & SLA Setup Guide

## 1. Domain & Subdomain Topology (`growthpulse.qzz.io`)

- `growthpulse.qzz.io` (`index.html`) — Public Website & Captcha-ready Intake
- `contact.growthpulse.qzz.io` (`contact.html`) — Authenticated Customer Support CRM Desk
- `admin.growthpulse.qzz.io` (`admin.html`) — Authenticated Admin Control Center

---

## 2. Supabase Database & Edge Functions Setup

1. Apply migrations sequentially:
   - `supabase/migrations/0001_preserve_legacy_and_crm_core.sql`
   - `supabase/migrations/0002_crm_validation_triggers_and_sla_functions.sql`
   - `supabase/migrations/0003_role_based_rls_and_storage.sql`
   - `supabase/migrations/0004_cron_legacy_import_and_realtime.sql`
2. Deploy Edge Functions (`supabase functions deploy <name>`):
   - `public-intake` (set `--no-verify-jwt` so public website form can invoke it cleanly; validates inputs, rate limit, honeypot, and optional Turnstile server-side)
   - `send-ticket-reply`
   - `email-webhook-sync` (`--no-verify-jwt` — validates `EMAIL_WEBHOOK_SECRET` / `GMAIL_PUBSUB_TOKEN` directly)
   - `whatsapp-webhook` (`--no-verify-jwt` — validates Meta `X-Hub-Signature-256` HMAC & `WHATSAPP_VERIFY_TOKEN` directly)
   - `sla-cron-worker` (`--no-verify-jwt` — validates `CRON_WORKER_SECRET` or authenticated `ADMIN` JWT directly)
   - `admin-operations` (`--no-verify-jwt` only if bootstrapping first Admin via `BOOTSTRAP_ADMIN_SECRET`; otherwise verifies `ADMIN` JWT directly on every operator action)

---

## 3. Configuring Email Providers

- **Option A — Resend:** Set `RESEND_API_KEY`, `SUPPORT_FROM_EMAIL`, `SUPPORT_FROM_NAME`. Configure Resend Inbound webhook to POST to `/functions/v1/email-webhook-sync?token=<EMAIL_WEBHOOK_SECRET>`.
- **Option B — Gmail / Google Workspace OAuth2 + Pub/Sub:** Set `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `GMAIL_USER_EMAIL`, `GMAIL_PUBSUB_TOKEN`. Point Gmail Watch Pub/Sub push subscription to `/functions/v1/email-webhook-sync?token=<GMAIL_PUBSUB_TOKEN>`. Synchronizes both Inbox customer replies and external Sent messages.
- **Option C — SMTP Relay (`backend/server.mjs`):** Run `backend/server.mjs` with `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_RELAY_SECRET` and set `SMTP_RELAY_URL` + `SMTP_RELAY_SECRET` in Supabase secrets. (Note: plain SMTP relays cannot read external Sent mail automatically; respond via CRM composer or use Gmail API).

---

## 4. Configuring WhatsApp Business Cloud API

1. In Meta App Dashboard -> WhatsApp Configuration, set Callback URL to:
   `https://<YOUR_PROJECT>.supabase.co/functions/v1/whatsapp-webhook`
2. Set `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_BUSINESS_ACCOUNT_ID` in Supabase secrets.
3. Until all 4 required credentials are set, the CRM explicitly reports **`NOT CONNECTED`** and refuses to fake delivery.
