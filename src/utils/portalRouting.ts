export type PortalType = 'public' | 'support';

/**
 * Detects portal based on subdomain (support.*), pathname (/support), or query param (?portal=support)
 */
export function getInitialPortal(): PortalType {
  if (typeof window === 'undefined') return 'public';

  const host = window.location.hostname.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);
  const portalParam = searchParams.get('portal')?.toLowerCase();

  if (portalParam === 'support') return 'support';
  if (portalParam === 'public') return 'public';

  if (host.startsWith('support.')) return 'support';
  if (path.includes('support')) return 'support';

  return 'public';
}
