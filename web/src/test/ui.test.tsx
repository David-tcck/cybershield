import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SeverityBadge } from '../components/ui/Badges';
import { ErrorState } from '../components/ui/States';
import { AppShell } from '../components/layout/AppShell';
import { SignIn } from '../pages/SignIn';
import { ApiError, parseError } from '../lib/api';
import { navFor } from '../nav';
import type { Me, Permission } from '../lib/types';

describe('SeverityBadge', () => {
  it('shows a text label, not only color', () => {
    render(<SeverityBadge severity="critical" />);
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('offers a retry action and shows request id', async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Search failed" requestId="req-1" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Search failed');
    expect(screen.getByText(/req-1/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('parseError', () => {
  it('reads the standard envelope', async () => {
    const res = new Response(
      JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Nope', details: [], request_id: 'r1' } }),
      { status: 403 },
    );
    const err = await parseError(res);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.code).toBe('FORBIDDEN');
    expect(err.isForbidden).toBe(true);
    expect(err.requestId).toBe('r1');
  });
  it('falls back when body is not an envelope', async () => {
    const err = await parseError(new Response('<html>bad gateway</html>', { status: 502, statusText: 'Bad Gateway' }));
    expect(err.code).toBe('HTTP_502');
    expect(err.message).toBe('Bad Gateway');
  });
});

describe('navigation by permission', () => {
  const viewer: Permission[] = ['security:view', 'rules:view'];
  it('hides screens the user has no permission for', () => {
    const labels = (p: Permission[]) => navFor(p).map((n) => n.label);
    expect(labels(viewer)).toEqual(['Overview', 'Event Explorer', 'Alerts', 'Incidents', 'Detection Rules']);
    expect(labels([...viewer, 'ai:use'])).toContain('AI Copilot');
    expect(labels([...viewer, 'audit:view'])).toContain('Audit Logs');
  });

  it('renders only permitted links in the shell', () => {
    const me: Me = { id: '1', email: 'v@x.io', display_name: 'Vera', role: 'viewer', csrf_token: 't', permissions: viewer };
    render(
      <MemoryRouter>
        <Routes>
          <Route element={<AppShell me={me} onSignOut={() => {}} />}>
            <Route index element={<p>home</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toHaveTextContent('Event Explorer');
    expect(nav).not.toHaveTextContent('Data Sources');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Overview');
  });
});

describe('SignIn', () => {
  it('validates inline before calling the API', async () => {
    const onSubmit = vi.fn();
    render(<SignIn onSubmit={onSubmit} showDemoHint={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows a generic message on invalid credentials and rate limiting', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(401, 'UNAUTHENTICATED', 'x'))
      .mockRejectedValueOnce(new ApiError(429, 'RATE_LIMITED', 'x'));
    render(<SignIn onSubmit={onSubmit} showDemoHint={false} />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.io');
    await userEvent.type(screen.getByLabelText('Password'), 'pw');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Too many sign-in attempts/);
  });

  it('toggles password visibility', async () => {
    render(<SignIn onSubmit={vi.fn()} showDemoHint={false} />);
    const pw = screen.getByLabelText('Password');
    expect(pw).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pw).toHaveAttribute('type', 'text');
  });
});
