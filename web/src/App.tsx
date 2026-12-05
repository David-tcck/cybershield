import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './components/layout/AppShell';
import { EmptyState, LoadingState, PermissionDenied } from './components/ui/States';
import { ToastProvider } from './components/ui/Toast';
import { SignIn } from './pages/SignIn';
import { Overview } from './pages/Overview';
import { Events } from './pages/Events';
import { AlertDetail, Alerts } from './pages/Alerts';
import { IncidentDetail, Incidents } from './pages/Incidents';
import { Rules } from './pages/Rules';
import { Copilot } from './pages/Copilot';
import { Audit, DataSources, Health, Settings } from './pages/Admin';
import { api, ApiError, setCsrfToken, setUnauthorizedHandler } from './lib/api';
import { SessionContext } from './lib/session';
import type { Me, Permission } from './lib/types';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2, refetchOnWindowFocus: false, staleTime: 5_000 },
  },
});

type Session = { state: 'loading' } | { state: 'anonymous' } | { state: 'authenticated'; me: Me };

export default function App() {
  const [session, setSession] = useState<Session>({ state: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    api<Me>('/api/v1/auth/me', { signal: ctrl.signal })
      .then((me) => { setCsrfToken(me.csrf_token); setSession({ state: 'authenticated', me }); })
      .catch((e) => { if ((e as Error).name !== 'AbortError') setSession({ state: 'anonymous' }); });
    // Session expired or user deactivated: any later 401 returns to sign-in.
    setUnauthorizedHandler(() => { setCsrfToken(undefined); queryClient.clear(); setSession({ state: 'anonymous' }); });
    return () => { ctrl.abort(); setUnauthorizedHandler(undefined); };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const me = await api<Me>('/api/v1/auth/login', { method: 'POST', body: { email, password } });
    setCsrfToken(me.csrf_token);
    setSession({ state: 'authenticated', me });
  }, []);

  const signOut = useCallback(async () => {
    try { await api('/api/v1/auth/logout', { method: 'POST' }); } catch { /* signing out locally regardless */ } finally {
      setCsrfToken(undefined); queryClient.clear(); setSession({ state: 'anonymous' });
    }
  }, []);

  if (session.state === 'loading') return <LoadingState label="Checking session…" />;
  const me = session.state === 'authenticated' ? session.me : null;
  const guard = (perm: Permission, el: ReactNode) => (me?.permissions.includes(perm) ? el : <PermissionDenied />);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          {!me ? (
            <Routes>
              <Route path="/signin" element={<SignIn onSubmit={signIn} />} />
              <Route path="*" element={<Navigate to="/signin" replace />} />
            </Routes>
          ) : (
            <SessionContext.Provider value={me}>
              <Routes>
                <Route path="/signin" element={<Navigate to="/" replace />} />
                <Route element={<AppShell me={me} onSignOut={signOut} />}>
                  <Route index element={guard('security:view', <Overview />)} />
                  <Route path="/events" element={guard('security:view', <Events />)} />
                  <Route path="/alerts" element={guard('security:view', <Alerts />)} />
                  <Route path="/alerts/:alertId" element={guard('security:view', <AlertDetail />)} />
                  <Route path="/incidents" element={guard('security:view', <Incidents />)} />
                  <Route path="/incidents/:incidentId" element={guard('security:view', <IncidentDetail />)} />
                  <Route path="/rules" element={guard('rules:view', <Rules />)} />
                  <Route path="/data-sources" element={guard('sources:manage', <DataSources />)} />
                  <Route path="/copilot" element={guard('ai:use', <Copilot />)} />
                  <Route path="/audit" element={guard('audit:view', <Audit />)} />
                  <Route path="/system" element={guard('system:view', <Health />)} />
                  <Route path="/settings" element={guard('settings:manage', <Settings />)} />
                  <Route path="*" element={<EmptyState title="Page not found" description="Check the address or use the navigation." />} />
                </Route>
              </Routes>
            </SessionContext.Provider>
          )}
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}
