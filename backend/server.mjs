import http from 'node:http';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadLocalEnv() {
  for (const envPath of [
    path.join(__dirname, '.env'),
    path.join(__dirname, '..', '.env'),
  ]) {
    if (!fsSync.existsSync(envPath)) continue;
    const lines = fsSync.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      let v = trimmed.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (k && !(k in process.env)) {
        process.env[k] = v;
      }
    }
  }
}
loadLocalEnv();

const PORT = Number(process.env.PORT || 8787);

function createTransporter() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== 'false',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function readJsonBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
  }
  return JSON.parse(raw || '{}');
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,x-growthpulse-relay-secret,x-predator-relay-secret');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
    sendJson(res, 200, {
      ok: true,
      service: 'GrowthPulse SMTP Relay Service',
      smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      relayProtected: Boolean(process.env.SMTP_RELAY_SECRET),
    });
    return;
  }

  // Authenticated Outbound SMTP Relay endpoint called by Supabase Edge Functions
  if (req.method === 'POST' && url.pathname === '/api/smtp-relay') {
    const expectedSecret = (process.env.SMTP_RELAY_SECRET || '').trim();
    const providedSecret = String(
      req.headers['x-growthpulse-relay-secret'] ||
        req.headers['x-predator-relay-secret'] ||
        ''
    ).trim();
    if (!expectedSecret || providedSecret !== expectedSecret) {
      sendJson(res, expectedSecret ? 401 : 424, {
        ok: false,
        error: expectedSecret ? 'Unauthorized SMTP relay secret.' : 'SMTP_RELAY_SECRET is not set on server.',
      });
      return;
    }

    const transporter = createTransporter();
    if (!transporter) {
      sendJson(res, 424, {
        ok: false,
        error: 'SMTP credentials missing on relay server (SMTP_USER / SMTP_PASS).',
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
      return;
    }

    try {
      const info = await transporter.sendMail({
        from:
          body.from ||
          `"${process.env.AUTO_REPLY_FROM_NAME || 'GrowthPulse Support'}" <${
            process.env.AUTO_REPLY_FROM_EMAIL || process.env.SMTP_USER
          }>`,
        to: Array.isArray(body.to) ? body.to.join(', ') : String(body.to || ''),
        cc: Array.isArray(body.cc) && body.cc.length ? body.cc.join(', ') : undefined,
        replyTo: body.replyTo || process.env.SMTP_USER,
        subject: String(body.subject || 'GrowthPulse CRM Message'),
        text: String(body.text || ''),
        html: body.html ? String(body.html) : undefined,
        inReplyTo: body.inReplyTo ? String(body.inReplyTo) : undefined,
        references: body.inReplyTo ? String(body.inReplyTo) : undefined,
      });

      sendJson(res, 200, {
        ok: true,
        messageId: info.messageId,
        accepted: info.accepted,
      });
    } catch (err) {
      sendJson(res, 502, {
        ok: false,
        error: err instanceof Error ? err.message : 'SMTP delivery failed',
      });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Endpoint not found. Primary CRM operations run via Supabase Edge Functions.' });
});

server.listen(PORT, () => {
  console.log(`GrowthPulse SMTP Relay listening on http://localhost:${PORT}`);
});
