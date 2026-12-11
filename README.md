# GrowthPulse Digital Systems (`growthpulse.qzz.io`) — Centralized Supabase CRM Platform

Multi-entry React 19 + TypeScript + Vite + Tailwind CSS v4 + Supabase PostgreSQL/Auth/Edge Functions CRM connecting the public website (`index.html`), three-panel Customer Support Team CRM (`contact.html`), and Admin Control Center (`admin.html`).

---

## Architecture & Entry Points

- **`index.html` — Public Marketing Storefront & Lead Intake:** Preserves all GrowthPulse services, pricing tiers, delivery workflow, case architectures, verified reviews, FAQ, legal dialogs, and WhatsApp/Email contact channels. Valid inquiries submit directly to `supabase/functions/public-intake` (with rate limiting, honeypot, optional Cloudflare Turnstile verification, and explicit `UNSYNCED` retry drafts if backend connectivity is unavailable).
- **`contact.html` — Customer Support & Contact Team CRM:** Secured via real **Supabase Auth** (`ADMIN`, `SUPPORT_MANAGER`, `SUPPORT_AGENT`). Features `Overview`, `Inbox`, `All Tickets`, `Assigned to Me`, `Unassigned`, `Complaints`, `Follow-ups`, `Customers`, `Notifications`, and `My Performance` with a 3-panel desktop workspace, live Supabase Realtime updates, Email/WhatsApp/Phone composer, Internal Notes, Storage attachments, and DB-enforced Part 8 accountability validation.
- **`admin.html` — Admin Operations Control Center:** Secured strictly to authenticated `ADMIN` accounts. Provides PostgreSQL-backed Executive KPIs, Ticket & Incomplete Review Queue, Complete Customer Master Profiles, Team Performance Metrics, SLA & Escalation Settings (`Asia/Kolkata` elapsed vs business-hours + holidays), Integration Health & Outbox Retries, Legacy Backup/Migration Importer, Server-Side Gemini Ads Studio, Reviews Moderation, and Real Inquiry Demand SEO analytics.

---

## Versioned PostgreSQL Migrations (`supabase/migrations/`)

1. `0001_preserve_legacy_and_crm_core.sql` — Safely snapshots any legacy tables (`_legacy_*_backup`) and creates all 14 normalized CRM tables (`profiles`, `customers`, `customer_channels`, `tickets`, `ticket_messages`, `internal_notes`, `ticket_assignments`, `ticket_events`, `follow_ups`, `notifications`, `webhook_events`, `outbound_jobs`, `attachments`, `integration_status`) plus `sla_settings`, `sla_events`, `intake_rate_limits`, `client_reviews`, `website_ads`, and `site_analytics_events`.
2. `0002_crm_validation_triggers_and_sla_functions.sql` — Prevents profile privilege escalation, blocks audit log tampering (`ticket_events`), enforces mandatory support accountability fields before `RESOLVED`/`CLOSED`, differentiates automated acknowledgements (`is_automated = true`) from human replies (`first_human_response_at`), computes elapsed/business-hours SLAs, and runs idempotent 3h reminders, 4h Admin escalations, and separate follow-up notifications (`process_sla_checks`).
3. `0003_role_based_rls_and_storage.sql` — Zero `USING (true)` policies on CRM data; strict role-scoped RLS for `anon`, `SUPPORT_AGENT`, `SUPPORT_MANAGER`, and `ADMIN`, plus private `ticket-attachments` Supabase Storage policies.
4. `0004_cron_legacy_import_and_realtime.sql` — Enables `supabase_realtime`, conditional 5-minute `pg_cron` SLA worker schedule, `admin_request_ticket_update`, and idempotent `import_legacy_crm_record` migration helper.

---

## Environment Variables & Secrets

- **Frontend Public Env (`.env`, prefix `VITE_` — never put secret keys here):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_TURNSTILE_SITE_KEY` (optional)
- **Supabase Edge Functions Secrets (`supabase/.env.example`, set via `supabase secrets set`):**
  - **Email (choose Resend, Gmail API OAuth2, or SMTP Relay):** `RESEND_API_KEY`, `SUPPORT_FROM_EMAIL`, `SUPPORT_FROM_NAME`, `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `GMAIL_USER_EMAIL`, `GMAIL_PUBSUB_TOKEN`, `SMTP_RELAY_URL`, `SMTP_RELAY_SECRET`, `EMAIL_WEBHOOK_SECRET`
  - **WhatsApp Business Cloud API:** `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`
  - **Security & Automation:** `BOOTSTRAP_ADMIN_SECRET`, `CRON_WORKER_SECRET`, `TURNSTILE_SECRET_KEY`, `GEMINI_API_KEY`
- **Optional Self-Hosted SMTP Relay (`backend/.env.example`):** `PORT`, `SMTP_RELAY_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`.

---

## Deployment & First-Time Admin Setup

1. Run SQL migrations in your Supabase project (`supabase db push` or SQL Editor running `0001` through `0004` in order).
2. Deploy all Edge Functions (`public-intake`, `send-ticket-reply`, `email-webhook-sync`, `whatsapp-webhook`, `sla-cron-worker`, `admin-operations`) and configure secrets via `supabase secrets set`.
3. Schedule `sla-cron-worker` every 5 minutes (Supabase Cron or external scheduler with `x-cron-secret: <CRON_WORKER_SECRET>`).
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (and in GitHub Repository Secrets for GitHub Actions deployment).
5. Open `admin.html` -> click **"First-Time Deployment? Bootstrap First Admin"** using your `BOOTSTRAP_ADMIN_SECRET` to create the initial `ADMIN` user (works only once when zero `ADMIN` profiles exist).

---

## Commands

```bash
npm install
npm run lint      # oxlint check
npm test          # Vitest real PostgreSQL (PGlite) migrations, RLS, triggers, adapters & SLA suite
npm run test:e2e  # Playwright headless Chromium multi-browser E2E suite
npm run build     # Type-check & isolated multi-entry build into dist/
npm run preview   # Serve dist/ locally
```
