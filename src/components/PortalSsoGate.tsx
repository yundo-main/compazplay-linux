import React, { useEffect } from 'react';
import { AlertCircle, ArrowUpRight, Loader2, ShieldCheck } from 'lucide-react';
import { AuthStatus } from '../hooks/useCompazplayAuth';
import { CompassLogo } from './CompassLogo';

interface PortalSsoGateProps {
  status: Extract<AuthStatus, 'loading' | 'unauthenticated' | 'misconfigured'>;
  portalUrl: string;
  portalLoginUrl: string;
}

const SSO_REDIRECT_GUARD_KEY = 'cp_linux_sso_redirect_ts';

export const PortalSsoGate: React.FC<PortalSsoGateProps> = ({
  status,
  portalUrl,
  portalLoginUrl,
}) => {
  const recentlyRedirected = (() => {
    if (typeof window === 'undefined') return false;
    try {
      const lastTs = Number(window.sessionStorage.getItem(SSO_REDIRECT_GUARD_KEY) || '0');
      return Date.now() - lastTs < 12000;
    } catch {
      return false;
    }
  })();

  const manualLoginUrl = portalLoginUrl.includes('reauth=1')
    ? portalLoginUrl
    : `${portalLoginUrl}${portalLoginUrl.includes('?') ? '&' : '?'}reauth=1`;

  useEffect(() => {
    if (status !== 'unauthenticated' || recentlyRedirected) return;
    try {
      window.sessionStorage.setItem(SSO_REDIRECT_GUARD_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => {
      window.location.replace(portalLoginUrl);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [status, portalLoginUrl, recentlyRedirected]);

  return (
    <div className="cartographic-grid flex min-h-screen items-center justify-center bg-[var(--bg)] p-6 text-[var(--fg)]">
      <section className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
          <CompassLogo className="h-10 w-10" />
        </div>

        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--patina)]/14 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--patina)]">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
          compazplay 통합 인증 연동
        </div>

        {status === 'loading' && (
          <>
            <h1 className="font-display text-xl font-bold tracking-tight text-[var(--fg)]">
              쉘리아 대륙 입항을 확인하고 있습니다
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
              메인 사이트(compazplay.com)의 Google 인증 세션을 자동으로 불러오는 중입니다.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-[var(--primary)]">
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              <span>인증 세션 확인 중...</span>
            </div>
          </>
        )}

        {status === 'unauthenticated' && (
          <>
            <h1 className="font-display text-xl font-bold tracking-tight text-[var(--fg)]">
              메인 포털 인증이 필요합니다
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">
              쉘리아 대륙 리눅스 실습실은 별도 로그인 없이{' '}
              <span className="font-semibold text-[var(--fg)]">compazplay.com</span>의 Google 통합
              인증으로 바로 이용합니다. 잠시 후 메인 포털 로그인 화면으로 이동합니다.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <a
                href={recentlyRedirected ? manualLoginUrl : portalLoginUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]"
              >
                compazplay 포털에서 Google 로그인하기
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
              <a
                href={portalUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--fg-muted)] transition hover:border-[var(--primary)] hover:text-[var(--fg)]"
              >
                compazplay.com 메인으로 돌아가기
              </a>
            </div>
          </>
        )}

        {status === 'misconfigured' && (
          <>
            <h1 className="font-display text-xl font-bold tracking-tight text-[var(--fg)]">
              통합 인증 환경 설정 점검 필요
            </h1>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--danger)]/35 bg-[var(--danger)]/8 p-3 text-left text-xs text-[var(--danger)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>
                Vercel 환경변수에 <code className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</code>
                (또는 <code className="font-mono font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code>)가
                설정되어 있지 않아 공용 인증 세션을 확인할 수 없습니다.
              </span>
            </div>
            <div className="mt-5">
              <a
                href={portalUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--primary)]"
              >
                compazplay.com 으로 이동
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
