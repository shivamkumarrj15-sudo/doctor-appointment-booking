import http from 'node:http';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'crm-data.json');

// Lightweight zero-dependency .env loader (backend/.env then repo .env)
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
const ROUTING_EMAIL = process.env.ROUTING_EMAIL || 'routing@predator.qzz.io';

async function readStore() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {
      totalVisitors: 0,
      totalTimeSpentSec: 0,
      reviews: [],
      leads: [],
      teamNotifications: [],
      adEvents: [],
    };
  }
}

async function writeStore(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function analyzeInquiryKeywords(text) {
  const lower = String(text || '').toLowerCase();
  const simpleSeo = [];
  const aiSeo = [];

  if (/web|site|domain/.test(lower)) simpleSeo.push('Website Development');
  if (/seo|rank/.test(lower)) simpleSeo.push('Simple SEO');
  if (/map|rank it|business profile/.test(lower)) simpleSeo.push('Google Map SEO');
  if (/ad|meta|marketing|10-day|20-day|1-month/.test(lower)) simpleSeo.push('Performance Marketing');
  if (/whatsapp|email|gmail|routing|sheet|crm/.test(lower)) simpleSeo.push('Workflow Automation');

  if (/\bai\b|artificial|chatgpt|gemini|llm/.test(lower)) aiSeo.push('AI SEO');
  if (/auto|workflow|tool/.test(lower)) aiSeo.push('AI Automation');
  if (/crm|lead|analytics/.test(lower)) aiSeo.push('CRM Automation');

  return {
    simpleSeoKeywords: simpleSeo.length ? simpleSeo : ['Website Development', 'Simple SEO'],
    aiSeoKeywords: aiSeo.length ? aiSeo : ['AI', 'AI SEO', 'AI Automation'],
  };
}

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

async function relayToAppsScript(bodyText) {
  const relayUrl = process.env.GOOGLE_APPS_SCRIPT_WEBHOOK_URL;
  if (!relayUrl) return;
  try {
    await fetch(relayUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: bodyText,
    });
  } catch {
    // Non-blocking relay
  }
}

async function readJsonBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
  }
  return { raw, parsed: JSON.parse(raw || '{}') };
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET') {
    const store = await readStore();
    if (url.searchParams.get('action') === 'state') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          totalVisitors: store.totalVisitors,
          totalFeedbacks: store.reviews.length,
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
          smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
          reviews: store.reviews,
        })
      );
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        service: 'Predator Automation & AI Backend',
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
        smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      })
    );
    return;
  }

  // Gemini AI Photo Ad Generator Endpoint (keeps GEMINI_API_KEY server-side)
  if (req.method === 'POST' && url.pathname === '/api/generate-ad') {
    let body;
    try {
      ({ parsed: body } = await readJsonBody(req));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }));
      return;
    }

    const apiKey =
      (body.sessionApiKey && String(body.sessionApiKey).trim()) ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      '';

    if (!apiKey) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: false,
          error:
            'No GEMINI_API_KEY configured on the server or session. Add GEMINI_API_KEY to backend/.env or provide a Session Gemini API key in Ads Studio.',
        })
      );
      return;
    }

    const topic = String(body.topic || '').trim();
    const businessDetails = String(body.businessDetails || '').trim();
    const adGoal = String(body.adGoal || '').trim();

    if (!topic) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Ad topic is required.' }));
      return;
    }

    const prompt = [
      `Design a sharp, studio-quality 16:9 digital marketing photograph/visual banner for "${topic}".`,
      businessDetails ? `Business context: ${businessDetails}.` : '',
      adGoal ? `Campaign angle: ${adGoal}.` : '',
      'Leave darker balanced space on the left for high-contrast website text overlay. Modern agency aesthetic, no messy garbled text or watermarks inside the image.',
    ]
      .filter(Boolean)
      .join(' ');

    try {
      const geminiRes = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ['TEXT', 'IMAGE'],
              imageConfig: { aspectRatio: '16:9' },
            },
          }),
        }
      );

      const data = await geminiRes.json();
      if (!geminiRes.ok) {
        res.writeHead(geminiRes.status, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            ok: false,
            error: data?.error?.message || `Gemini API returned ${geminiRes.status}`,
          })
        );
        return;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      let imageDataUrl = '';
      let modelNote = '';
      for (const part of parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          modelNote = part.text;
        }
      }

      if (!imageDataUrl) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            ok: false,
            error: 'Gemini responded without an inline image payload.',
          })
        );
        return;
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, imageDataUrl, modelNote }));
      return;
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: false,
          error: err?.message || 'Network error calling Gemini API.',
        })
      );
      return;
    }
  }

  if (req.method === 'POST') {
    let rawBody = '';
    let parsed = {};
    try {
      ({ raw: rawBody, parsed } = await readJsonBody(req));
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
      return;
    }

    const store = await readStore();
    store.teamNotifications = store.teamNotifications || [];

    const {
      eventType,
      payload = {},
      contactTeamEmails = [],
      customerSupportEmail = '',
      autoResponderEnabled = true,
      autoReplySubject = 'Re: Predator — Inquiry Logged & Team Reviewing',
      autoReplyBody = 'Thank you for reaching out to Predator. Our team has logged your inquiry and will reply shortly.',
    } = parsed;

    const transporter = createTransporter();

    if (eventType === 'visit') {
      store.totalVisitors += 1;
    } else if (eventType === 'feedback') {
      store.reviews.unshift({
        ...payload,
        name: (payload.name && String(payload.name).trim()) || 'unknown',
        autoRewardPercent: 2,
        rewardStatus: 'Auto-Credited 2%',
        syncedToSheet: true,
        createdAt: new Date().toISOString(),
      });
    } else if (eventType === 'ad_click' || eventType === 'ad_impression') {
      store.adEvents.unshift({ eventType, ...payload, createdAt: new Date().toISOString() });
    } else if (eventType === 'team_status') {
      const idx = store.leads.findIndex((l) => l.leadId === payload.leadId);
      if (idx !== -1) {
        store.leads[idx] = { ...store.leads[idx], ...payload, updatedAt: new Date().toISOString() };
      }
    } else if (eventType === 'lead') {
      const targetEmail = payload.email;
      const visitorName = (payload.name && String(payload.name).trim()) || 'unknown';
      const analyzed = analyzeInquiryKeywords(
        `${payload.notes || ''} ${(payload.selectedServices || []).join(' ')} ${payload.selectedPlan || ''}`
      );
      const simpleSeoKeywords = payload.simpleSeoKeywords || analyzed.simpleSeoKeywords;
      const aiSeoKeywords = payload.aiSeoKeywords || analyzed.aiSeoKeywords;
      const channelLabel = payload.channel || 'Website Email';

      const enriched = {
        ...payload,
        name: visitorName,
        simpleSeoKeywords,
        aiSeoKeywords,
        teamNotified: true,
        createdAt: new Date().toISOString(),
      };
      store.leads.unshift(enriched);

      store.teamNotifications.unshift({
        id: `NTF-${Date.now()}`,
        leadId: payload.leadId || '',
        userName: visitorName,
        userEmail: targetEmail || undefined,
        channel: channelLabel,
        timeSpentOnSiteSec: Number(payload.timeSpentOnSiteSec || 0),
        simpleSeoKeywords,
        aiSeoKeywords,
        status: payload.isPartial === false ? 'Reported to Admin' : 'Pending Team Action',
        createdAt: new Date().toISOString(),
      });

      const notifyRecipients = Array.from(
        new Set(
          [
            ROUTING_EMAIL,
            ...(Array.isArray(contactTeamEmails) ? contactTeamEmails : []),
            customerSupportEmail,
          ].filter((e) => typeof e === 'string' && e.includes('@'))
        )
      );

      if (transporter) {
        try {
          if (notifyRecipients.length > 0) {
            await transporter.sendMail({
              from: `"${process.env.AUTO_REPLY_FROM_NAME || 'Predator Desk'}" <${process.env.AUTO_REPLY_FROM_EMAIL || ROUTING_EMAIL}>`,
              to: notifyRecipients.join(','),
              subject: `[Predator Alert] ${visitorName} via ${channelLabel}`,
              text: JSON.stringify(enriched, null, 2),
            });
          }

          if (targetEmail && autoResponderEnabled) {
            await transporter.sendMail({
              from: `"${process.env.AUTO_REPLY_FROM_NAME || 'Predator Desk'}" <${process.env.AUTO_REPLY_FROM_EMAIL || ROUTING_EMAIL}>`,
              to: targetEmail,
              replyTo: ROUTING_EMAIL,
              subject: autoReplySubject,
              text: `${autoReplyBody}\n\nDetected Focus: ${aiSeoKeywords.join(', ')}`,
            });
          }
        } catch (err) {
          console.error('SMTP auto-reply warning:', err?.message || err);
        }
      }
    } else if (eventType === 'test_auto_reply' && payload.recipientEmail) {
      if (transporter) {
        try {
          await transporter.sendMail({
            from: `"${process.env.AUTO_REPLY_FROM_NAME || 'Predator Desk'}" <${process.env.AUTO_REPLY_FROM_EMAIL || ROUTING_EMAIL}>`,
            to: payload.recipientEmail,
            replyTo: ROUTING_EMAIL,
            subject: autoReplySubject,
            text: autoReplyBody,
          });
        } catch (err) {
          console.error('SMTP test auto-reply warning:', err?.message || err);
        }
      }
    }

    await writeStore(store);
    await relayToAppsScript(rawBody);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        ok: true,
        totalVisitors: store.totalVisitors,
        smtpSent: Boolean(transporter),
      })
    );
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(PORT, () => {
  console.log(`Predator Automation Backend listening on http://localhost:${PORT}`);
});
