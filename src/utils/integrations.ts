import type { PublicSubdomainKey } from '../types/platform';

export function sanitizeSafeUrl(raw: string | undefined): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#contact';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Disallow javascript:, data:, vbscript:, etc.
  }
  return '#contact';
}

export function extractYouTubeId(rawUrl?: string): string | null {
  const raw = (rawUrl || '').trim();
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    if (host.includes('youtu.be')) {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      return id && /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
    }
    if (host.includes('youtube.com')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v');
      const parts = u.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => ['embed', 'shorts', 'live', 'v'].includes(p));
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    // Not a full URL
  }
  return null;
}

export function getYouTubeThumbnailUrl(ytId: string): string {
  return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(ytId: string, autoplay = true, muted = true): string {
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  return `https://www.youtube.com/embed/${ytId}?${params.toString()}`;
}

export function buildDirectCustomerWhatsAppUrl(rawPhone?: string | null, messageText = ''): string | null {
  const digits = (rawPhone || '').replace(/\D/g, '');
  if (!digits) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(messageText)}`;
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
