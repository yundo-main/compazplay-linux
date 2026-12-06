import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  getPortalLoginUrl,
  getPortalUrl,
  isCompazplayProductionHost,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'local-preview' | 'misconfigured';

export interface CompazplayUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  provider?: string;
}

export interface CompazplayAuthState {
  status: AuthStatus;
  user: CompazplayUser | null;
  isProductionHost: boolean;
  portalUrl: string;
  portalLoginUrl: string;
  signOut: () => Promise<void>;
}

function mapSupabaseUser(u: User): CompazplayUser {
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (u.email ? u.email.split('@')[0] : '탐험가');
  const avatarUrl =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    undefined;
  const appMeta = (u.app_metadata ?? {}) as Record<string, unknown>;
  const provider = typeof appMeta.provider === 'string' ? appMeta.provider : undefined;

  return {
    id: u.id,
    email: u.email ?? '',
    displayName: fullName,
    avatarUrl,
    provider,
  };
}

export function useCompazplayAuth(): CompazplayAuthState {
  const isProductionHost = isCompazplayProductionHost();
  const forceRequireAuth = import.meta.env.VITE_REQUIRE_AUTH === 'true';
  const enforceSso = isProductionHost || forceRequireAuth;

  const portalUrl = getPortalUrl();
  const portalLoginUrl = getPortalLoginUrl();

  const [status, setStatus] = useState<AuthStatus>(() => {
    if (!isSupabaseConfigured || !supabase) {
      return enforceSso ? 'misconfigured' : 'local-preview';
    }
    return 'loading';
  });
  const [user, setUser] = useState<CompazplayUser | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setStatus(enforceSso ? 'misconfigured' : 'local-preview');
      setUser(null);
      return;
    }

    let cancelled = false;

    const verifySession = async () => {
      try {
        const { data, error } = await client.auth.getUser();
        if (cancelled) return;
        if (!error && data.user) {
          try {
            window.sessionStorage.removeItem('cp_linux_sso_redirect_ts');
          } catch {
            // ignore storage errors
          }
          setUser(mapSupabaseUser(data.user));
          setStatus('authenticated');
        } else {
          setUser(null);
          setStatus(enforceSso ? 'unauthenticated' : 'local-preview');
        }
      } catch {
        if (cancelled) return;
        setUser(null);
        setStatus(enforceSso ? 'unauthenticated' : 'local-preview');
      }
    };

    verifySession();

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      if (session?.user) {
        setUser(mapSupabaseUser(session.user));
        setStatus('authenticated');
      } else {
        setUser(null);
        setStatus(enforceSso ? 'unauthenticated' : 'local-preview');
      }
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, [enforceSso]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (enforceSso) {
      window.location.href = portalLoginUrl;
    } else {
      setStatus('local-preview');
    }
  }, [enforceSso, portalLoginUrl]);

  return {
    status,
    user,
    isProductionHost,
    portalUrl,
    portalLoginUrl,
    signOut,
  };
}
