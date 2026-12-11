import http from 'node:http';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import {
  dispatchTicketReply,
  processPublicIntake,
  runSlaAndOutboxWorker,
} from '../../supabase/functions/_shared/crmEngine.ts';
import { UnifiedEmailAdapter } from '../../supabase/functions/_shared/emailAdapter.ts';
import { WhatsAppBusinessAdapter } from '../../supabase/functions/_shared/whatsappAdapter.ts';
import {
  createPgliteServiceGateway,
  queryAsRole,
  TEST_IDS,
} from './pgliteHarness.ts';

interface UserEntry {
  id: string;
  email: string;
  password: string;
  role: string;
  fullName: string;
}

const TEST_USERS: UserEntry[] = [
  { id: TEST_IDS.ADMIN, email: 'admin@growthpulse.qzz.io', password: 'AdminPass!2026', role: 'ADMIN', fullName: 'GrowthPulse Admin' },
  { id: TEST_IDS.MANAGER, email: 'manager@growthpulse.qzz.io', password: 'ManagerPass!2026', role: 'SUPPORT_MANAGER', fullName: 'Support Manager' },
  { id: TEST_IDS.AGENT_A, email: 'agenta@growthpulse.qzz.io', password: 'AgentAPass!2026', role: 'SUPPORT_AGENT', fullName: 'Agent Alpha' },
  { id: TEST_IDS.AGENT_B, email: 'agentb@growthpulse.qzz.io', password: 'AgentBPass!2026', role: 'SUPPORT_AGENT', fullName: 'Agent Beta' },
];

function makeFakeJwt(sub: string, email: string): string {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const p = Buffer.from(
    JSON.stringify({ sub, email, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 86400 })
  ).toString('base64url');
  const s = crypto.createHmac('sha256', 'test-secret').update(`${h}.${p}`).digest('base64url');
  return `${h}.${p}.${s}`;
}

function decodeJwtSub(authHeader?: string): { role: 'anon' | 'authenticated'; sub: string | null } {
  if (!authHeader) return { role: 'anon', sub: null };
  const tok = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!tok || tok === 'test-anon-key') return { role: 'anon', sub: null };
  try {
    const parts = tok.split('.');
    if (parts.length < 2) return { role: 'anon', sub: null };
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      sub?: string;
      role?: string;
    };
    if (payload.sub && payload.role === 'authenticated') {
      return { role: 'authenticated', sub: payload.sub };
    }
  } catch {
    // Ignore malformed token
  }
  return { role: 'anon', sub: null };
}

function parseValueFilter(expr: string, col: string, params: unknown[]): string {
  const dotIdx = expr.indexOf('.');
  if (dotIdx === -1) return 'true';
  const op = expr.slice(0, dotIdx);
  const rawVal = expr.slice(dotIdx + 1);

  if (op === 'eq') {
    if (rawVal === 'true' || rawVal === 'false') {
      params.push(rawVal === 'true');
    } else {
      params.push(rawVal);
    }
    return `t.${col} = $${params.length}`;
  }
  if (op === 'gte') {
    params.push(rawVal);
    return `t.${col} >= $${params.length}`;
  }
  if (op === 'lte') {
    params.push(rawVal);
    return `t.${col} <= $${params.length}`;
  }
  if (op === 'is') {
    return rawVal === 'null' ? `t.${col} is null` : `t.${col} is not null`;
  }
  if (op === 'in') {
    const inner = rawVal.replace(/^\(|\)$/g, '');
    const vals = inner
      .split(',')
      .map((s) => s.trim().replace(/^"|"$/g, ''))
      .filter(Boolean);
    params.push(vals);
    return `t.${col} = any($${params.length})`;
  }
  if (op === 'not') {
    return `not (${parseValueFilter(rawVal, col, params)})`;
  }
  return 'true';
}

export async function startLocalSupabaseTestServer(pg: PGlite, options?: { failEmailInitially?: boolean }) {
  const db = createPgliteServiceGateway(pg);
  let shouldFailEmail = Boolean(options?.failEmailInitially);

  const emailAdapter = new UnifiedEmailAdapter(
    {
      resendApiKey: 'test_resend',
      supportFromEmail: 'support@growthpulse.qzz.io',
      supportFromName: 'GrowthPulse Support',
    },
    async () => {
      if (shouldFailEmail) {
        return new Response(JSON.stringify({ message: 'Simulated SMTP outage' }), {
          status: 502,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ id: `test_msg_${Date.now()}` }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  );
  const waAdapter = new WhatsAppBusinessAdapter({});

  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
    const reqAllow = req.headers['access-control-request-headers'];
    res.setHeader(
      'Access-Control-Allow-Headers',
      typeof reqAllow === 'string' && reqAllow.trim()
        ? reqAllow
        : 'authorization,apikey,content-type,x-client-info,x-supabase-api-version,prefer,range,accept,accept-profile,content-profile'
    );
    res.setHeader('Access-Control-Expose-Headers', 'content-range');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const rawBody = Buffer.concat(chunks).toString('utf8');
    const body = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};

    const send = (status: number, data: unknown, extraHeaders?: Record<string, string>) => {
      res.writeHead(status, { 'Content-Type': 'application/json', ...(extraHeaders || {}) });
      res.end(JSON.stringify(data));
    };

    try {
      // AUTH ENDPOINTS
      if (url.pathname === '/auth/v1/token' && req.method === 'POST') {
        const email = String(body.email || '').toLowerCase();
        const password = String(body.password || '');
        const user = TEST_USERS.find((u) => u.email === email && u.password === password);
        if (!user) {
          send(400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
          return;
        }
        const token = makeFakeJwt(user.id, user.email);
        send(200, {
          access_token: token,
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: `refresh_${user.id}`,
          user: { id: user.id, email: user.email, role: 'authenticated' },
        });
        return;
      }

      if (url.pathname === '/auth/v1/user' && req.method === 'GET') {
        const auth = decodeJwtSub(req.headers.authorization);
        const user = TEST_USERS.find((u) => u.id === auth.sub);
        if (!user) {
          send(401, { message: 'Invalid session' });
          return;
        }
        send(200, { id: user.id, email: user.email, role: 'authenticated' });
        return;
      }

      if (url.pathname === '/auth/v1/logout') {
        res.writeHead(204);
        res.end();
        return;
      }

      // EDGE FUNCTIONS
      if (url.pathname.startsWith('/functions/v1/')) {
        const fn = url.pathname.replace('/functions/v1/', '');
        if (fn === 'public-intake') {
          const out = await processPublicIntake(db, emailAdapter, body as never, { skipRateLimit: true });
          send(out.statusCode, out);
          return;
        }

        const auth = decodeJwtSub(req.headers.authorization);
        const user = TEST_USERS.find((u) => u.id === auth.sub);
        if (!user) {
          send(401, { ok: false, error: 'Authentication required' });
          return;
        }

        if (fn === 'send-ticket-reply') {
          const out = await dispatchTicketReply(
            db,
            { id: user.id, full_name: user.fullName, email: user.email, role: user.role },
            emailAdapter,
            waAdapter,
            body as never
          );
          send(out.ok ? 200 : out.configured ? 502 : 424, out);
          return;
        }

        if (fn === 'sla-cron-worker') {
          if (user.role !== 'ADMIN') {
            send(403, { ok: false, error: 'Admin required' });
            return;
          }
          const out = await runSlaAndOutboxWorker(db, emailAdapter, waAdapter, body.nowIso as string | undefined);
          send(200, { ok: true, ...out });
          return;
        }

        if (fn === 'admin-operations') {
          if (user.role !== 'ADMIN') {
            send(403, { ok: false, error: 'Admin required' });
            return;
          }
          const action = String(body.action || '');
          if (action === 'retry_outbound_job') {
            await pg.query("update public.outbound_jobs set status = 'QUEUED', next_attempt_at = now() where id = $1", [
              body.jobId,
            ]);
            const w = await runSlaAndOutboxWorker(db, emailAdapter, waAdapter);
            const jRes = await pg.query('select * from public.outbound_jobs where id = $1', [body.jobId]);
            send(200, { ok: true, job: jRes.rows[0], worker: w });
            return;
          }
          if (action === 'sync_integration_health') {
            const ints = await pg.query('select * from public.integration_status order by integration_key');
            send(200, { ok: true, integrations: ints.rows });
            return;
          }
          send(200, { ok: true });
          return;
        }
      }

      // POSTGREST RPC
      if (url.pathname.startsWith('/rest/v1/rpc/')) {
        const rpcName = url.pathname.replace('/rest/v1/rpc/', '');
        const auth = decodeJwtSub(req.headers.authorization);
        if (rpcName === 'admin_request_ticket_update') {
          const r = await queryAsRole(pg, auth.role, auth.sub, (exec) =>
            exec<{ admin_request_ticket_update: unknown }>(
              'select public.admin_request_ticket_update($1::uuid, $2::text)',
              [body.p_ticket_id, body.p_note || '']
            )
          );
          send(200, r[0]?.admin_request_ticket_update || { ok: true });
          return;
        }
        send(200, {});
        return;
      }

      // POSTGREST TABLES
      if (url.pathname.startsWith('/rest/v1/')) {
        const table = url.pathname.replace('/rest/v1/', '');
        if (!/^[a-z_]+$/.test(table)) {
          send(404, { message: 'Not found' });
          return;
        }

        const auth = decodeJwtSub(req.headers.authorization);
        const acceptSingle = (req.headers.accept || '').includes('application/vnd.pgrst.object+json');
        const prefer = String(req.headers.prefer || '');

        if (req.method === 'GET') {
          const selectParam = url.searchParams.get('select') || '*';
          const params: unknown[] = [];
          const wheres: string[] = [];

          for (const [k, v] of url.searchParams.entries()) {
            if (['select', 'order', 'limit', 'offset'].includes(k)) continue;
            if (!/^[a-z_]+$/.test(k)) continue;
            wheres.push(parseValueFilter(v, k, params));
          }

          let orderSql = '';
          const orders = url.searchParams.getAll('order');
          if (orders.length > 0) {
            const parts = orders
              .map((o) => {
                const [col, dir] = o.split('.');
                return /^[a-z_]+$/.test(col) ? `t.${col} ${dir === 'desc' ? 'desc' : 'asc'}` : '';
              })
              .filter(Boolean);
            if (parts.length) orderSql = `order by ${parts.join(', ')}`;
          }

          const limitParam = url.searchParams.get('limit');
          const offsetParam = url.searchParams.get('offset');
          const rangeHeader = req.headers.range;
          let limitSql = limitParam ? `limit ${Number(limitParam)}` : '';
          let offsetSql = offsetParam ? `offset ${Number(offsetParam)}` : '';
          if (rangeHeader) {
            const m = rangeHeader.match(/^(\d+)-(\d+)$/);
            if (m) {
              const start = Number(m[1]);
              const end = Number(m[2]);
              offsetSql = `offset ${start}`;
              limitSql = `limit ${end - start + 1}`;
            }
          }

          const whereSql = wheres.length ? `where ${wheres.join(' and ')}` : '';
          let sqlSelect = 't.*';
          let joins = '';

          if (table === 'tickets' && selectParam.includes('customer:customers')) {
            sqlSelect = 't.*, row_to_json(c.*) as customer, row_to_json(p.*) as assignee';
            joins =
              'left join public.customers c on c.id = t.customer_id left join public.profiles p on p.id = t.assigned_to';
          } else if (table === 'internal_notes' && selectParam.includes('author:profiles')) {
            sqlSelect = 't.*, row_to_json(p.*) as author';
            joins = 'left join public.profiles p on p.id = t.author_id';
          } else if (table === 'follow_ups' && selectParam.includes('assignee:profiles')) {
            sqlSelect = 't.*, row_to_json(c.*) as customer, row_to_json(p.*) as assignee, row_to_json(tk.*) as ticket';
            joins =
              'left join public.customers c on c.id = t.customer_id left join public.profiles p on p.id = t.assigned_to left join public.tickets tk on tk.id = t.ticket_id';
          }

          const rows = await queryAsRole(pg, auth.role, auth.sub, (exec) =>
            exec(
              `select ${sqlSelect} from public.${table} t ${joins} ${whereSql} ${orderSql} ${limitSql} ${offsetSql}`,
              params
            )
          );

          const headers: Record<string, string> = {};
          if (prefer.includes('count=exact')) {
            headers['Content-Range'] = `0-${Math.max(0, rows.length - 1)}/${rows.length}`;
          }

          if (acceptSingle) {
            if (rows.length === 0) {
              send(406, { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' });
              return;
            }
            send(200, rows[0], headers);
            return;
          }

          send(200, rows, headers);
          return;
        }

        if (req.method === 'POST') {
          const payloadArr = Array.isArray(body) ? (body as Array<Record<string, unknown>>) : [body];
          const inserted: unknown[] = [];

          await queryAsRole(pg, auth.role, auth.sub, async (exec) => {
            for (const row of payloadArr) {
              const keys = Object.keys(row).filter((k) => /^[a-z_]+$/.test(k));
              const vals = keys.map((k) =>
                typeof row[k] === 'object' && row[k] !== null && !Array.isArray(row[k])
                  ? JSON.stringify(row[k])
                  : row[k]
              );
              const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
              const r = await exec(
                `insert into public.${table} (${keys.join(', ')}) values (${placeholders}) returning *`,
                vals
              );
              if (r[0]) inserted.push(r[0]);
            }
          });

          if (acceptSingle) send(201, inserted[0] || {});
          else send(201, inserted);
          return;
        }

        if (req.method === 'PATCH') {
          const params: unknown[] = [];
          const keys = Object.keys(body).filter((k) => /^[a-z_]+$/.test(k));
          const sets = keys.map((k) => {
            const val = body[k];
            params.push(
              typeof val === 'object' && val !== null && !Array.isArray(val) ? JSON.stringify(val) : val
            );
            return `${k} = $${params.length}`;
          });

          const wheres: string[] = [];
          for (const [k, v] of url.searchParams.entries()) {
            if (k === 'select' || !/^[a-z_]+$/.test(k)) continue;
            wheres.push(parseValueFilter(v, k, params).replace(/^t\./, ''));
          }

          const rows = await queryAsRole(pg, auth.role, auth.sub, (exec) =>
            exec(
              `update public.${table} set ${sets.join(', ')} where ${wheres.join(' and ') || 'true'} returning *`,
              params
            )
          );

          if (acceptSingle) send(200, rows[0] || {});
          else send(200, rows);
          return;
        }

        if (req.method === 'DELETE') {
          const params: unknown[] = [];
          const wheres: string[] = [];
          for (const [k, v] of url.searchParams.entries()) {
            if (k === 'select' || !/^[a-z_]+$/.test(k)) continue;
            wheres.push(parseValueFilter(v, k, params).replace(/^t\./, ''));
          }
          await queryAsRole(pg, auth.role, auth.sub, (exec) =>
            exec(`delete from public.${table} where ${wheres.join(' and ') || 'false'}`, params)
          );
          send(204, null);
          return;
        }
      }

      send(404, { error: 'Unhandled endpoint' });
    } catch (err) {
      send(400, {
        message: err instanceof Error ? err.message : 'Database request rejected',
        error: err instanceof Error ? err.message : 'Database request rejected',
      });
    }
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const port = (server.address() as AddressInfo).port;

  return {
    url: `http://127.0.0.1:${port}`,
    anonKey: 'test-anon-key',
    setFailEmail(v: boolean) {
      shouldFailEmail = v;
    },
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}
