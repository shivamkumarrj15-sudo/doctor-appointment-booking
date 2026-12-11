import fs from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import type { CrmDbGateway, DbRow } from '../../supabase/functions/_shared/crmEngine.ts';

export const TEST_IDS = {
  ADMIN: '11111111-1111-4111-8111-111111111111',
  MANAGER: '22222222-2222-4222-8222-222222222222',
  AGENT_A: '33333333-3333-4333-8333-333333333333',
  AGENT_B: '44444444-4444-4444-8444-444444444444',
};

const MIGRATION_DIR = path.resolve(process.cwd(), 'supabase', 'migrations');

const SUPABASE_TEST_SHIM_SQL = `
  do $$
  begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then
      create role anon nologin;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then
      create role authenticated nologin;
    end if;
    if not exists (select 1 from pg_roles where rolname = 'service_role') then
      create role service_role nologin bypassrls;
    end if;
  end $$;

  create schema if not exists auth;
  create schema if not exists storage;

  create table if not exists auth.users (
    id uuid primary key,
    email text unique not null,
    raw_user_meta_data jsonb default '{}'::jsonb,
    created_at timestamptz default now()
  );

  create or replace function auth.uid() returns uuid
  language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
  $$;

  create or replace function auth.role() returns text
  language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon');
  $$;

  create table if not exists storage.buckets (
    id text primary key,
    name text not null,
    public boolean default false,
    file_size_limit bigint,
    allowed_mime_types text[]
  );

  create table if not exists storage.objects (
    id uuid primary key default gen_random_uuid(),
    bucket_id text,
    name text,
    owner uuid,
    created_at timestamptz default now()
  );

  grant usage on schema public, auth, storage to anon, authenticated, service_role;
`;

export async function createBootstrappedPostgres(): Promise<PGlite> {
  const pg = new PGlite();
  await pg.exec(SUPABASE_TEST_SHIM_SQL);

  const files = (await fs.readdir(MIGRATION_DIR))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(path.join(MIGRATION_DIR, file), 'utf8');
    await pg.exec(sql);
  }

  // Grant table permissions matching hosted Supabase PostgREST defaults (enforced strictly via RLS!)
  await pg.exec(`
    grant select, insert, update, delete on all tables in schema public to authenticated;
    grant select, insert on public.client_reviews, public.website_ads, public.site_analytics_events to anon;
    grant usage, select on all sequences in schema public to anon, authenticated, service_role;
  `);

  // Seed test staff profiles linked to auth.users
  await pg.exec(`
    insert into auth.users (id, email) values
      ('${TEST_IDS.ADMIN}', 'admin@growthpulse.qzz.io'),
      ('${TEST_IDS.MANAGER}', 'manager@growthpulse.qzz.io'),
      ('${TEST_IDS.AGENT_A}', 'agenta@growthpulse.qzz.io'),
      ('${TEST_IDS.AGENT_B}', 'agentb@growthpulse.qzz.io');

    insert into public.profiles (id, full_name, email, role, active) values
      ('${TEST_IDS.ADMIN}', 'GrowthPulse Admin', 'admin@growthpulse.qzz.io', 'ADMIN', true),
      ('${TEST_IDS.MANAGER}', 'Support Manager', 'manager@growthpulse.qzz.io', 'SUPPORT_MANAGER', true),
      ('${TEST_IDS.AGENT_A}', 'Agent Alpha', 'agenta@growthpulse.qzz.io', 'SUPPORT_AGENT', true),
      ('${TEST_IDS.AGENT_B}', 'Agent Beta', 'agentb@growthpulse.qzz.io', 'SUPPORT_AGENT', true);
  `);

  return pg;
}

export async function queryAsRole<T = Record<string, unknown>>(
  pg: PGlite,
  role: 'anon' | 'authenticated' | 'postgres',
  userId: string | null,
  fn: (exec: <R = T>(sql: string, params?: unknown[]) => Promise<R[]>) => Promise<T>
): Promise<T> {
  await pg.exec('begin');
  try {
    await pg.query("select set_config('request.jwt.claim.role', $1, true)", [role === 'postgres' ? 'service_role' : role]);
    await pg.query("select set_config('request.jwt.claim.sub', $1, true)", [userId || '']);
    if (role !== 'postgres') {
      await pg.exec(`set local role ${role}`);
    }
    const exec = async <R = T>(sql: string, params?: unknown[]): Promise<R[]> => {
      const res = await pg.query<R>(sql, params);
      return res.rows;
    };
    const out = await fn(exec);
    await pg.exec('commit');
    return out;
  } catch (err) {
    await pg.exec('rollback');
    throw err;
  }
}

export function createPgliteServiceGateway(pg: PGlite): CrmDbGateway {
  return {
    async findCustomerByNormalizedEmail(email) {
      const r = await pg.query<DbRow>('select * from public.customers where normalized_email = $1 limit 1', [email]);
      return r.rows[0] || null;
    },
    async findCustomerByNormalizedPhone(phone) {
      const r = await pg.query<DbRow>('select * from public.customers where normalized_phone = $1 limit 1', [phone]);
      return r.rows[0] || null;
    },
    async findCustomerByChannel(channelType, normalizedIdentity) {
      const r = await pg.query<DbRow>(
        'select c.* from public.customer_channels cc join public.customers c on c.id = cc.customer_id where cc.channel_type = $1 and cc.normalized_identity = $2 limit 1',
        [channelType, normalizedIdentity]
      );
      return r.rows[0] || null;
    },
    async insertCustomer(input) {
      const r = await pg.query<DbRow>(
        'insert into public.customers (full_name, email, phone, company_name, lead_source) values ($1, $2, $3, $4, $5) returning *',
        [input.fullName, input.email || null, input.phone || null, input.companyName || '', input.leadSource]
      );
      return r.rows[0];
    },
    async updateCustomer(id, patch) {
      const keys = Object.keys(patch);
      if (!keys.length) {
        const cur = await pg.query<DbRow>('select * from public.customers where id = $1', [id]);
        return cur.rows[0];
      }
      const sets = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
      const vals = keys.map((k) => patch[k]);
      const r = await pg.query<DbRow>(`update public.customers set ${sets} where id = $1 returning *`, [id, ...vals]);
      return r.rows[0];
    },
    async upsertCustomerChannel(input) {
      await pg.query(
        'insert into public.customer_channels (customer_id, channel_type, external_identity, normalized_identity, display_label, verified) values ($1, $2, $3, $4, $5, $6) on conflict (channel_type, normalized_identity) do nothing',
        [input.customerId, input.channelType, input.externalIdentity, input.normalizedIdentity, input.displayLabel, Boolean(input.verified)]
      );
    },

    async createTicket(input) {
      const cols = Object.keys(input);
      const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
      const vals = cols.map((k) =>
        typeof input[k] === 'object' && input[k] !== null && !Array.isArray(input[k])
          ? JSON.stringify(input[k])
          : input[k]
      );
      const r = await pg.query<DbRow>(
        `insert into public.tickets (${cols.join(', ')}) values (${placeholders}) returning *`,
        vals
      );
      return r.rows[0];
    },
    async getTicketById(ticketId) {
      const r = await pg.query<DbRow>('select * from public.tickets where id = $1 limit 1', [ticketId]);
      return r.rows[0] || null;
    },
    async findTicketByNumber(ticketNumber) {
      const r = await pg.query<DbRow>('select * from public.tickets where ticket_number = $1 limit 1', [ticketNumber]);
      return r.rows[0] || null;
    },
    async findTicketByEmailThread(threadId) {
      const r = await pg.query<DbRow>(
        'select * from public.tickets where email_thread_id = $1 order by created_at desc limit 1',
        [threadId]
      );
      return r.rows[0] || null;
    },
    async findOpenWhatsAppTicketByCustomer(customerId) {
      const r = await pg.query<DbRow>(
        `select * from public.tickets where customer_id = $1 and channel in ('WHATSAPP','WEBSITE_WHATSAPP') and status not in ('RESOLVED','CLOSED') order by last_activity_at desc limit 1`,
        [customerId]
      );
      return r.rows[0] || null;
    },
    async updateTicket(ticketId, patch) {
      const cols = Object.keys(patch);
      const sets = cols.map((k, i) => `${k} = $${i + 2}`).join(', ');
      const vals = cols.map((k) => patch[k]);
      const r = await pg.query<DbRow>(`update public.tickets set ${sets} where id = $1 returning *`, [ticketId, ...vals]);
      return r.rows[0];
    },

    async insertTicketMessage(input) {
      const cols = Object.keys(input);
      const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
      const vals = cols.map((k) =>
        typeof input[k] === 'object' && input[k] !== null && !Array.isArray(input[k])
          ? JSON.stringify(input[k])
          : input[k]
      );
      try {
        const r = await pg.query<DbRow>(
          `insert into public.ticket_messages (${cols.join(', ')}) values (${placeholders}) returning *`,
          vals
        );
        return { row: r.rows[0], duplicate: false };
      } catch (err) {
        if ((err as { code?: string }).code === '23505') {
          const ex = await pg.query<DbRow>(
            'select * from public.ticket_messages where provider = $1 and provider_message_id = $2 limit 1',
            [input.provider, input.provider_message_id]
          );
          return { row: ex.rows[0] || input, duplicate: true };
        }
        throw err;
      }
    },
    async updateTicketMessageById(id, patch) {
      const cols = Object.keys(patch);
      const sets = cols.map((k, i) => `${k} = $${i + 2}`).join(', ');
      const vals = cols.map((k) => patch[k]);
      await pg.query(`update public.ticket_messages set ${sets} where id = $1`, [id, ...vals]);
    },
    async updateTicketMessageByProviderId(provider, providerMessageId, patch) {
      const cols = Object.keys(patch);
      const sets = cols.map((k, i) => `${k} = $${i + 3}`).join(', ');
      const vals = cols.map((k) => patch[k]);
      await pg.query(
        `update public.ticket_messages set ${sets} where provider = $1 and provider_message_id = $2`,
        [provider, providerMessageId, ...vals]
      );
    },

    async insertWebhookEvent(input) {
      try {
        const r = await pg.query<DbRow>(
          `insert into public.webhook_events (provider, external_event_id, event_type, signature_verified, payload_hash, raw_payload, processing_status) values ($1,$2,$3,$4,$5,$6,'RECEIVED') returning id`,
          [input.provider, input.externalEventId, input.eventType, input.signatureVerified, input.payloadHash, JSON.stringify(input.rawPayload)]
        );
        return { inserted: true, id: String(r.rows[0].id) };
      } catch (err) {
        if ((err as { code?: string }).code === '23505') return { inserted: false };
        throw err;
      }
    },
    async updateWebhookEvent(id, status, errorMessage) {
      await pg.query(
        'update public.webhook_events set processing_status = $2, error_message = $3, processed_at = now() where id = $1',
        [id, status, errorMessage || null]
      );
    },

    async insertOutboundJob(input) {
      const cols = Object.keys(input);
      const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
      const vals = cols.map((k) =>
        typeof input[k] === 'object' && input[k] !== null && !Array.isArray(input[k])
          ? JSON.stringify(input[k])
          : input[k]
      );
      const r = await pg.query<DbRow>(
        `insert into public.outbound_jobs (${cols.join(', ')}) values (${placeholders}) on conflict (idempotency_key) do nothing returning *`,
        vals
      );
      return r.rows[0] || null;
    },
    async updateOutboundJob(id, patch) {
      const cols = Object.keys(patch);
      const sets = cols.map((k, i) => `${k} = $${i + 2}`).join(', ');
      const vals = cols.map((k) => patch[k]);
      await pg.query(`update public.outbound_jobs set ${sets}, updated_at = now() where id = $1`, [id, ...vals]);
    },
    async listDueOutboundJobs(limit) {
      const r = await pg.query<DbRow>(
        `select * from public.outbound_jobs where status in ('QUEUED','FAILED') and attempt_count < max_attempts and next_attempt_at <= now() order by next_attempt_at asc limit $1`,
        [limit]
      );
      return r.rows;
    },

    async listStaffByRoles(roles) {
      const r = await pg.query<DbRow>(
        'select id, full_name, email, role from public.profiles where role = any($1) and active = true',
        [roles]
      );
      return r.rows;
    },
    async insertNotifications(rows) {
      for (const n of rows) {
        await pg.query(
          'insert into public.notifications (recipient_user_id, ticket_id, notification_type, title, message) values ($1, $2, $3, $4, $5)',
          [n.recipient_user_id, n.ticket_id || null, n.notification_type, n.title, n.message]
        );
      }
    },
    async getSlaSettings() {
      const r = await pg.query<DbRow>('select * from public.sla_settings where id = 1');
      return r.rows[0] || {};
    },
    async runSlaChecks(nowIso) {
      const r = await pg.query<{ process_sla_checks: Record<string, unknown> }>(
        'select public.process_sla_checks(coalesce($1::timestamptz, now()))',
        [nowIso || null]
      );
      return r.rows[0]?.process_sla_checks || {};
    },
    async recordIntakeRateHit(ipHash) {
      await pg.query('insert into public.intake_rate_limits (ip_hash) values ($1)', [ipHash]);
      const r = await pg.query<{ cnt: string }>(
        "select count(*)::text as cnt from public.intake_rate_limits where ip_hash = $1 and created_at >= now() - interval '10 minutes'",
        [ipHash]
      );
      return Number(r.rows[0]?.cnt || 0);
    },
    async updateIntegrationStatus(key, patch) {
      const cols = Object.keys(patch);
      if (!cols.length) return;
      const sets = cols.map((k, i) => `${k} = $${i + 2}`).join(', ');
      const vals = cols.map((k) =>
        typeof patch[k] === 'object' && patch[k] !== null && !Array.isArray(patch[k])
          ? JSON.stringify(patch[k])
          : patch[k]
      );
      await pg.query(
        `update public.integration_status set ${sets}, updated_at = now() where integration_key = $1`,
        [key, ...vals]
      );
    },
  };
}
