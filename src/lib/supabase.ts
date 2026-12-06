import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_SUPABASE_URL = 'https://sqyamqlvrhignebhtazb.supabase.co';
export const DEFAULT_PORTAL_URL = 'https://www.compazplay.com';

export function resolveCookieDomain(hostname: string): string | undefined {
  const host = hostname.toLowerCase();
  if (host === 'compazplay.com' || host.endsWith('.compazplay.com')) {
    return '.compazplay.com';
  }
  return undefined;
}

export function isCompazplayProductionHost(hostname?: string): boolean {
  const host = (hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '')).toLowerCase();
  return host === 'compazplay.com' || host.endsWith('.compazplay.com');
}

export function getPortalUrl(): string {
  const raw = (import.meta.env.VITE_PORTAL_URL as string | undefined)?.trim();
  if (raw && /^https?:\/\//i.test(raw)) {
    return raw.replace(/\/+$/, '');
  }
  return DEFAULT_PORTAL_URL;
}

/**
 * Returns the main compazplay portal login URL.
 * compazplay-portal's /auth/callback allows internal relative paths and trusted
 * https://*.compazplay.com URLs, so production subdomains return directly to the
 * exact page after Google OAuth completes.
 */
export function getPortalLoginUrl(forceReauth = false): string {
  const portalUrl = getPortalUrl();
  const rawNext = (import.meta.env.VITE_PORTAL_NEXT_PATH as string | undefined)?.trim();
  const reauthParam = forceReauth ? '&reauth=1' : '';

  if (rawNext) {
    if (
      (rawNext.startsWith('/') && !rawNext.startsWith('//')) ||
      /^https:\/\/([a-z0-9-]+\.)*compazplay\.com(\/|$)/i.test(rawNext)
    ) {
      return `${portalUrl}/login?next=${encodeURIComponent(rawNext)}${reauthParam}`;
    }
  }

  if (typeof window !== 'undefined' && isCompazplayProductionHost(window.location.hostname)) {
    return `${portalUrl}/login?next=${encodeURIComponent(window.location.href)}${reauthParam}`;
  }

  return `${portalUrl}/login?next=${encodeURIComponent('/')}${reauthParam}`;
}

function resolveSupabaseEnv(): { url: string; key: string } | null {
  const url =
    ((import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_SUPABASE_URL).replace(
      /\/+$/,
      '',
    );
  const key = (
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY as string | undefined) ||
    ''
  ).trim();

  if (!url || !key) return null;
  return { url, key };
}

const envConfig = resolveSupabaseEnv();
const cookieDomain =
  typeof window !== 'undefined' ? resolveCookieDomain(window.location.hostname) : undefined;

export const isSupabaseConfigured = envConfig !== null;

export const supabase: SupabaseClient | null = envConfig
  ? createBrowserClient(envConfig.url, envConfig.key, {
      cookieOptions: cookieDomain
        ? { domain: cookieDomain, sameSite: 'lax', secure: true, path: '/' }
        : { sameSite: 'lax', path: '/' },
    })
  : null;
