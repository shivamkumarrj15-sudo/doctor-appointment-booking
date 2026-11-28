export type PortalType = 'public' | 'admin' | 'support';

/**
 * Detects portal based on subdomain (admin.*, support.*), pathname (/admin, /support), or query param (?portal=admin, ?portal=support)
 */
export function getInitialPortal(): PortalType {
  if (typeof window === 'undefined') return 'public';

  const host = window.location.hostname.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);
  const portalParam = searchParams.get('portal')?.toLowerCase();

  // 1. Check Query Param first (best for localhost testing)
  if (portalParam === 'admin') return 'admin';
  if (portalParam === 'support') return 'support';
  if (portalParam === 'public') return 'public';

  // 2. Check Subdomain (for production e.g. admin.shivamweb.agency, support.shivamweb.agency)
  if (host.startsWith('admin.')) return 'admin';
  if (host.startsWith('support.')) return 'support';

  // 3. Check Pathname
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/support')) return 'support';

  return 'public';
}

/**
 * Switch active portal gracefully
 */
export function setPortalUrl(portal: PortalType) {
  if (typeof window === 'undefined') return;

  const url = new URL(window.location.href);
  if (portal === 'public') {
    url.searchParams.delete('portal');
    if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/support')) {
      url.pathname = '/';
    }
  } else {
    url.searchParams.set('portal', portal);
  }
  window.history.pushState({}, '', url.toString());
}
