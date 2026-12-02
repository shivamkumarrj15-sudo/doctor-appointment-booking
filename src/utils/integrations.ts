import type { AdminConfig, ClientReview, PublicSubdomainKey } from '../types/platform';

export function sanitizeSafeUrl(raw: string | undefined): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#services';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Disallow javascript:, data:, vbscript:, etc.
  }
  return '#services';
}

export function buildWhatsAppUrl(
  rawNumber: string,
  payload: {
    brandName: string;
    name?: string;
    services: string[];
    plan?: string | null;
    requirements?: string[];
    notes?: string;
    source: string;
  }
): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return null;

  const lines: string[] = [
    `Hello ${payload.brandName} Team,`,
    '',
    `Plan: ${payload.plan || 'Need Recommendation'}`,
    `Services: ${payload.services.length > 0 ? payload.services.join(', ') : 'Digital Services Inquiry'}`,
  ];

  if (payload.requirements && payload.requirements.length > 0) {
    lines.push(`Requirements: ${payload.requirements.join(', ')}`);
  }
  if (payload.name?.trim()) lines.push(`Name: ${payload.name.trim()}`);
  if (payload.notes?.trim()) {
    lines.push(`Details: ${payload.notes.trim()}`);
  } else {
    lines.push('Please review our requirements and reply with next steps.');
  }
  lines.push(`Channel: ${payload.source}`);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMailtoUrl(
  targetEmail: string,
  subject: string,
  body: string
): string {
  return `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGmailComposeUrl(
  targetEmail: string,
  subject: string,
  body: string
): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildSubdomainLink(
  subdomain: PublicSubdomainKey,
  entryFile: string,
  domainRoot: string
): string {
  if (typeof window === 'undefined') return `./${entryFile}`;
  const host = window.location.hostname.toLowerCase();
  const isLocalOrGithub =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.github.io') ||
    host.endsWith('.pages.dev') ||
    host.endsWith('.vercel.app');

  if (isLocalOrGithub) {
    return `./${entryFile}`;
  }

  const cleanRoot = domainRoot.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  return subdomain === 'main'
    ? `https://${cleanRoot}/`
    : `https://${subdomain}.${cleanRoot}/`;
}

export function hasRemoteAutomationEndpoint(config: AdminConfig): boolean {
  const url =
    config.appsScriptWebhookUrl.trim() ||
    (import.meta.env.VITE_AUTOMATION_WEBHOOK_URL as string | undefined)?.trim() ||
    '';
  return Boolean(url);
}

export async function dispatchBackendEvent(
  config: AdminConfig,
  eventType:
    | 'visit'
    | 'feedback'
    | 'lead'
    | 'team_status'
    | 'ad_impression'
    | 'ad_click'
    | 'test_auto_reply',
  payload: Record<string, unknown>
): Promise<{ ok: boolean; mode: 'webhook' | 'local'; note: string }> {
  const url =
    config.appsScriptWebhookUrl.trim() ||
    (import.meta.env.VITE_AUTOMATION_WEBHOOK_URL as string | undefined)?.trim() ||
    '';

  if (!url) {
    return {
      ok: true,
      mode: 'local',
      note: 'Saved in local CRM store. Connect your Apps Script Web App or SMTP Backend URL in Admin Settings for real outbound email delivery.',
    };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        eventType,
        brandName: config.brandName,
        routingEmail: config.personalRoutingEmail,
        contactTeamEmails: config.contactTeamEmails,
        customerSupportEmail: config.customerSupportEmail,
        whatsappNumber: config.personalWhatsAppNumber,
        autoReplyFromEmail: config.autoReplyFromEmail,
        autoResponderEnabled: config.autoResponderEnabled,
        autoReplySubject: config.autoReplySubject,
        autoReplyBody: config.autoReplyBody,
        timestamp: new Date().toISOString(),
        payload,
      }),
    });

    if (!res.ok) {
      return {
        ok: false,
        mode: 'webhook',
        note: 'Webhook responded with an error; saved safely in local CRM backup.',
      };
    }

    return {
      ok: true,
      mode: 'webhook',
      note: 'Delivered to webhook/Apps Script & automated reply triggered.',
    };
  } catch {
    return {
      ok: false,
      mode: 'local',
      note: 'Endpoint unreachable; saved cleanly in local CRM store.',
    };
  }
}

export async function fetchSheetReviews(
  config: AdminConfig
): Promise<{ reviews?: ClientReview[]; totalVisitors?: number } | null> {
  const url =
    config.appsScriptWebhookUrl.trim() ||
    (import.meta.env.VITE_AUTOMATION_WEBHOOK_URL as string | undefined)?.trim() ||
    '';

  if (!url) return null;

  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}action=state`);
    if (!res.ok) return null;
    return (await res.json()) as { reviews?: ClientReview[]; totalVisitors?: number };
  } catch {
    return null;
  }
}
