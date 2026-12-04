import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './components/layout/AppShell';
import { LoadingState, PermissionDenied } from './components/ui/States';
import { SignIn } from './pages/SignIn';
import { NotFound, Placeholder } from './pages/Placeholder';
import { api, ApiError, setCsrfToken } from './lib/api';
import type { Me } from './lib/types';
import { NAV } from './nav';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, err) => !(err instanceof ApiError && [401, 403, 404].includes(err.status)) && count < 2,
      refetchOnWindowFocus: false,
    },
  },
});

type Session = { state: 'loading' } | { state: 'anonymous' } | { state: 'authenticated'; me: Me };

export default function App() {
  const [session, setSession] = useState<Session>({ state: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    api<Me>('/api/v1/auth/me', { signal: ctrl.signal })
      .then((me) => {
        setCsrfToken(me.csrf_token);
        setSession({ state: 'authenticated', me });
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setSession({ state: 'anonymous' });
      });
    return () => ctrl.abort();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const me = await api<Me>('/api/v1/auth/login', { method: 'POST', body: { email, password } });
    setCsrfToken(me.csrf_token);
    setSession({ state: 'authenticated', me });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api('/api/v1/auth/logout', { method: 'POST' });
    } finally {
      setCsrfToken(undefined);
      queryClient.clear();
      setSession({ state: 'anonymous' });
    }
  }, []);

  if (session.state === 'loading') return <LoadingState label="Checking session…" />;

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {session.state === 'anonymous' ? (
            <>
              <Route path="/signin" element={<SignIn onSubmit={signIn} />} />
              <Route path="*" element={<Navigate to="/signin" replace />} />
            </>
          ) : (
            <>
              <Route path="/signin" element={<Navigate to="/" replace />} />
              <Route element={<AppShell me={session.me} onSignOut={signOut} />}>
                {NAV.map((n) => (
                  <Route
                    key={n.path}
                    path={n.path === '/' ? undefined : `${n.path}/*`}
                    index={n.path === '/'}
                    element={n.roles.includes(session.me.role) ? <Placeholder /> : <PermissionDenied />}
                  />
                ))}
                <Route path="*" element={<NotFound />} />
              </Route>
            </>
          )}
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
