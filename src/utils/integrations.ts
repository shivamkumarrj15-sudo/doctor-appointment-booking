import type { PublicSubdomainKey } from '../types/platform';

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
    ticketNumber?: string;
    source: string;
  }
): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return null;

  const lines: string[] = [
    `Hello ${payload.brandName} Team,`,
    '',
    payload.ticketNumber ? `Ticket Ref: ${payload.ticketNumber}` : '',
    `Plan: ${payload.plan || 'Need Recommendation'}`,
    `Services: ${payload.services.length > 0 ? payload.services.join(', ') : 'Digital Services Inquiry'}`,
  ].filter(Boolean);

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
  const isLocalOrHosted =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.github.io') ||
    host.endsWith('.pages.dev') ||
    host.endsWith('.vercel.app');

  if (isLocalOrHosted) {
    return `./${entryFile}`;
  }

  const cleanRoot = domainRoot.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  return subdomain === 'main'
    ? `https://${cleanRoot}/`
    : `https://${subdomain}.${cleanRoot}/`;
}
