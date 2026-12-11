import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare global {
  interface Window {
    __GROWTHPULSE_RUNTIME_CONFIG__?: {
      supabaseUrl?: string;
      supabaseAnonKey?: string;
      turnstileSiteKey?: string;
    };
    __PREDATOR_RUNTIME_CONFIG__?: {
      supabaseUrl?: string;
      supabaseAnonKey?: string;
      turnstileSiteKey?: string;
    };
  }
}

function readRuntimeEnv(key: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY' | 'VITE_TURNSTILE_SITE_KEY'): string {
  if (typeof window !== 'undefined') {
    const cfg = window.__GROWTHPULSE_RUNTIME_CONFIG__ || window.__PREDATOR_RUNTIME_CONFIG__;
    if (cfg) {
      if (key === 'VITE_SUPABASE_URL' && 'supabaseUrl' in cfg) {
        return (cfg.supabaseUrl || '').trim();
      }
      if (key === 'VITE_SUPABASE_ANON_KEY' && 'supabaseAnonKey' in cfg) {
        return (cfg.supabaseAnonKey || '').trim();
      }
      if (key === 'VITE_TURNSTILE_SITE_KEY' && 'turnstileSiteKey' in cfg) {
        return (cfg.turnstileSiteKey || '').trim();
      }
    }
  }
  const viteVal = import.meta.env[key] as string | undefined;
  return (viteVal || '').trim();
}

export const SUPABASE_URL = readRuntimeEnv('VITE_SUPABASE_URL');
export const SUPABASE_ANON_KEY = readRuntimeEnv('VITE_SUPABASE_ANON_KEY');
export const TURNSTILE_SITE_KEY = readRuntimeEnv('VITE_TURNSTILE_SITE_KEY');

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function resolvePortalAuthStorageKey(): string {
  if (typeof window === 'undefined') return 'growthpulse-crm-auth-default';
  const path = window.location.pathname.toLowerCase();
  const host = window.location.hostname.toLowerCase();
  if (path.endsWith('/admin.html') || path.includes('/admin') || host.startsWith('admin.')) {
    return 'growthpulse-crm-auth-admin';
  }
  if (path.endsWith('/contact.html') || path.includes('/contact') || host.startsWith('contact.')) {
    return 'growthpulse-crm-auth-contact';
  }
  return 'growthpulse-crm-auth-public';
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        storageKey: resolvePortalAuthStorageKey(),
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

export function getEdgeFunctionUrl(functionName: string): string {
  if (!SUPABASE_URL) return '';
  return `${SUPABASE_URL.replace(/\/+$/, '')}/functions/v1/${functionName}`;
}

export async function invokePublicEdgeFunction<T = Record<string, unknown>>(
  functionName: string,
  payload: unknown
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: 'Central CRM backend is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing).',
    };
  }

  try {
    const res = await fetch(getEdgeFunctionUrl(functionName), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => null)) as T | null;
    if (!res.ok) {
      const errMsg =
        (data && typeof data === 'object' && 'error' in data && String((data as { error: unknown }).error)) ||
        `Server returned HTTP ${res.status}`;
      return { ok: false, status: res.status, data, error: errMsg };
    }
    return { ok: true, status: res.status, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : 'Network error connecting to central CRM backend.',
    };
  }
}

export async function invokeAuthedEdgeFunction<T = Record<string, unknown>>(
  functionName: string,
  payload: unknown
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: 'Supabase is not configured.',
    };
  }

  const { data: sessData } = await supabase.auth.getSession();
  const accessToken = sessData.session?.access_token;
  if (!accessToken) {
    return {
      ok: false,
      status: 401,
      data: null,
      error: 'Authentication required. Please sign in again.',
    };
  }

  try {
    const res = await fetch(getEdgeFunctionUrl(functionName), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => null)) as T | null;
    if (!res.ok) {
      const errMsg =
        (data && typeof data === 'object' && 'error' in data && String((data as { error: unknown }).error)) ||
        `Request failed with HTTP ${res.status}`;
      return { ok: false, status: res.status, data, error: errMsg };
    }
    return { ok: true, status: res.status, data };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : 'Network error calling backend endpoint.',
    };
  }
}
