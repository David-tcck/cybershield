import type { ReactNode } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionContext } from '../lib/session';
import { ToastProvider } from '../components/ui/Toast';
import { AlertDetail, Alerts } from '../pages/Alerts';
import { EventDrawer } from '../pages/Events';
import { AnswerView } from '../components/CopilotPanel';
import type { AIAnswer, AlertDetail as Detail, Me, Permission, SecurityEvent } from '../lib/types';

type Handler = (url: URL, init?: RequestInit) => { status?: number; body: unknown };
const calls: { method: string; path: string; body?: unknown }[] = [];

function mockApi(routes: Record<string, Handler>) {
  calls.length = 0;
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), 'http://localhost');
    const method = (init?.method ?? 'GET').toUpperCase();
    calls.push({ method, path: url.pathname + url.search, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const h = routes[`${method} ${url.pathname}`];
    if (!h) return new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: `no mock for ${method} ${url.pathname}`, details: [] } }), { status: 404 });
    const { status = 200, body } = h(url, init);
    return new Response(JSON.stringify(body), { status });
  }));
}

function app(ui: ReactNode, path: string, perms: Permission[]) {
  const me: Me = { id: 'u1', email: 'a@x.io', display_name: 'Ana Lyst', role: 'analyst', csrf_token: 'c', permissions: perms };
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}><ToastProvider><SessionContext.Provider value={me}>
      <MemoryRouter initialEntries={[path]}><Routes><Route path="/alerts" element={ui} /><Route path="/alerts/:alertId" element={ui} /></Routes></MemoryRouter>
    </SessionContext.Provider></ToastProvider></QueryClientProvider>,
  );
}

const ANALYST: Permission[] = ['security:view', 'rules:view', 'alerts:edit', 'incidents:edit', 'ai:use'];
const VIEWER: Permission[] = ['security:view', 'rules:view'];
const event: SecurityEvent = { event_id: 'e1', source_id: 's1', schema_version: 1, event_type: 'auth.login.failure', occurred_at: '2026-12-05T10:00:00Z',
  received_at: '2026-12-05T10:00:01Z', severity: 'medium', src_ip: '203.0.113.10', username: 'root', raw_payload: '{"message":"<img src=x onerror=alert(1)>"}' };
const alert: Detail = { id: 'a1', fingerprint: 'f', rule_id: 'r1', rule_name: 'Brute-force Login', rule_version: 2, title: 'Brute-force Login (src_ip 203.0.113.10)', description: '',
  severity: 'high', status: 'new', first_seen: '2026-12-05T10:00:00Z', last_seen: '2026-12-05T10:01:00Z', occurrence_count: 12, assignee: null,
  source_entities: { src_ip: '203.0.113.10' }, matched_values: { count: 12, threshold: 10 }, rule_explanation: 'Fires when at least 10 events occur.',
  evidence_event_ids: ['e1'], evidence_events: [event], notes: [], incidents: [], history: [] };
const common: Record<string, Handler> = {
  'GET /api/v1/rules': () => ({ body: { items: [] } }),
  'GET /api/v1/users/assignable': () => ({ body: { items: [{ id: 'u1', display_name: 'Ana Lyst' }] } }),
};

afterEach(() => vi.unstubAllGlobals());

describe('Alerts list', () => {
  it('shows an error with retry and keeps the filters (PRD journey C)', async () => {
    let fail = true;
    mockApi({ ...common, 'GET /api/v1/alerts': () => (fail ? { status: 500, body: { error: { code: 'INTERNAL', message: 'An internal error occurred.', details: [], request_id: 'req-9' } } } : { body: { items: [alert], page: { page: 1, page_size: 50, total: 1 } } }) });
    app(<Alerts />, '/alerts?severity=high', ANALYST);
    expect(await screen.findByRole('alert')).toHaveTextContent('An internal error occurred.');
    expect(screen.getByText(/req-9/)).toBeInTheDocument();
    expect(screen.getByLabelText('Severity')).toHaveValue('high');
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('link', { name: /Brute-force Login/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Severity')).toHaveValue('high');
    expect(calls.filter((c) => c.path.startsWith('/api/v1/alerts?')).every((c) => c.path.includes('severity=high'))).toBe(true);
  });

  it('shows an empty state that explains how to get data', async () => {
    mockApi({ ...common, 'GET /api/v1/alerts': () => ({ body: { items: [], page: { page: 1, page_size: 50, total: 0 } } }) });
    app(<Alerts />, '/alerts', VIEWER);
    expect(await screen.findByText('No alerts yet')).toBeInTheDocument();
    expect(screen.getByText(/make demo-data/)).toBeInTheDocument();
  });
});

describe('Alert detail', () => {
  it('explains why the alert fired and lets an analyst change status with confirmation', async () => {
    mockApi({ ...common, 'GET /api/v1/alerts/a1': () => ({ body: alert }), 'PATCH /api/v1/alerts/a1': () => ({ body: { ...alert, status: 'false_positive' } }) });
    app(<AlertDetail />, '/alerts/a1', ANALYST);
    expect(await screen.findByText('Fires when at least 10 events occur.')).toBeInTheDocument();
    expect(screen.getByText('v2')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: /Evidence events/ })).toHaveTextContent('203.0.113.10');

    await userEvent.click(screen.getByRole('button', { name: 'Mark false positive' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('The detection rule is not changed');
    expect(calls.some((c) => c.method === 'PATCH')).toBe(false); // nothing sent before confirming
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(calls.find((c) => c.method === 'PATCH')?.body).toEqual({ status: 'false_positive' }));
    expect(await screen.findByText('Alert updated')).toBeInTheDocument();
  });

  it('hides every mutating control and the Copilot from a read-only viewer', async () => {
    mockApi({ ...common, 'GET /api/v1/alerts/a1': () => ({ body: alert }) });
    app(<AlertDetail />, '/alerts/a1', VIEWER);
    await screen.findByText('Fires when at least 10 events occur.');
    for (const name of [/Start investigating/, /Mark/, /Create incident/, /Add note/, /Summarize/]) expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Assignee')).not.toBeInTheDocument();
  });
});

describe('untrusted content', () => {
  it('renders raw payloads as text, never as HTML', async () => {
    mockApi({ 'GET /api/v1/events/e1/related': () => ({ body: { alerts: [], incidents: [] } }) });
    const { container } = app(<EventDrawer event={event} onClose={() => {}} />, '/alerts', VIEWER);
    expect(await screen.findByLabelText('Raw payload')).toHaveTextContent('<img src=x onerror=alert(1)>');
    expect(container.ownerDocument.querySelector('img')).toBeNull();
  });

  it('labels AI output, separates facts from hypotheses and links evidence', () => {
    const a: AIAnswer = { summary: 'Twelve failed logins.', confirmed_evidence: ['count = 12'], possible_interpretation: ['Could be password guessing.'], recommended_steps: ['Check for a later success.'],
      uncertainty: ['<b>Source reputation unknown</b>'], evidence_refs: [{ type: 'alert', id: 'a1', label: 'Brute-force' }, { type: 'knowledge', id: 'kb:brute-force', label: 'Playbook' }],
      notice: 'AI-generated; verify before acting.', model: { provider: 'mock', name: 'mock', input_tokens: 0, output_tokens: 0 } };
    app(<AnswerView answer={a} />, '/alerts', ANALYST);
    expect(screen.getByText('AI-generated; verify before acting.')).toBeInTheDocument();
    expect(screen.getByText('Confirmed evidence (facts)')).toBeInTheDocument();
    expect(screen.getByText('Possible interpretation (hypotheses)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alert: Brute-force' })).toHaveAttribute('href', '/alerts/a1');
    expect(screen.getByText('<b>Source reputation unknown</b>')).toBeInTheDocument(); // model text shown literally
  });
});
