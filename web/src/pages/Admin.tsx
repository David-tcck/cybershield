import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAction, useFilters } from '../lib/hooks';
import { fmtNumber, fmtTime, humanize, qs, resolveRange, TIMEZONE } from '../lib/format';
import type { AuditLog, DataSource, Page, Role, Settings as SettingsT, SystemHealth, User } from '../lib/types';
import { CodeBlock, Q, TimeRangePicker, rangeFromParams, rangeToParams } from '../components/Common';
import { Card, KV, Pagination, Table } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Form';
import { EmptyState } from '../components/ui/States';
import { Confirm, Overlay } from '../components/ui/Overlay';
import { useToast } from '../components/ui/Toast';
import { useMe } from '../lib/session';

// ---------- Data sources ----------

export function DataSources() {
  const query = useQuery({ queryKey: ['sources'], refetchInterval: 15_000, queryFn: () => api<Page<DataSource>>('/api/v1/data-sources') });
  const [creating, setCreating] = useState(false);
  const [token, setToken] = useState<DataSource | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'rotate' | 'revoke'; src: DataSource } | null>(null);
  const rotate = useAction<DataSource, DataSource>({ method: 'POST', path: (s) => `/api/v1/data-sources/${s.id}/rotate-token`, invalidate: ['sources'], onDone: setToken });
  const revoke = useAction<DataSource>({ method: 'POST', path: (s) => `/api/v1/data-sources/${s.id}/revoke-token`, success: 'Token revoked', invalidate: ['sources'] });
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setCreating(true)}>New data source</Button></div>
      <Q query={query}>{(d) => d.items.length === 0 ? <EmptyState title="No data sources" description="Create a data source to get an ingestion token." /> : (
        <Table caption="Data sources" rows={d.items} rowKey={(s) => s.id} columns={[
          { header: 'Name', cell: (s) => <span><span className="block">{s.name}</span><span className="text-xs text-muted">{s.description}</span></span> },
          { header: 'Type', cell: (s) => s.type },
          { header: 'Status', cell: (s) => <span className={s.status === 'active' ? 'text-success' : 'text-danger'}>{humanize(s.status)}</span> },
          { header: 'Token', cell: (s) => <span className="font-mono text-xs">{s.token_prefix ? `${s.token_prefix}…` : '—'}</span> },
          { header: 'Last event', cell: (s) => fmtTime(s.last_event_at), className: 'whitespace-nowrap text-xs' },
          { header: 'Events', cell: (s) => fmtNumber(s.events_received), className: 'text-right' },
          { header: 'Errors', cell: (s) => fmtNumber(s.error_count), className: 'text-right' },
          { header: 'Actions', cell: (s) => <span className="flex gap-1"><Button variant="secondary" onClick={() => setConfirm({ kind: 'rotate', src: s })}>Rotate token</Button>{s.status === 'active' && <Button variant="ghost" onClick={() => setConfirm({ kind: 'revoke', src: s })}>Revoke</Button>}</span> },
        ]} />
      )}</Q>
      {creating && <CreateSource onClose={() => setCreating(false)} onCreated={(s) => { setCreating(false); setToken(s); }} />}
      {token && <TokenReveal source={token} onClose={() => setToken(null)} />}
      {confirm && <Confirm danger title={confirm.kind === 'rotate' ? 'Rotate ingestion token?' : 'Revoke ingestion token?'} confirmLabel={confirm.kind === 'rotate' ? 'Rotate' : 'Revoke'}
        message={`${confirm.src.name}: the current token stops working immediately.${confirm.kind === 'rotate' ? ' A new token is shown once.' : ' The source cannot send events until a new token is issued.'}`}
        loading={rotate.isPending || revoke.isPending} onClose={() => setConfirm(null)}
        onConfirm={() => (confirm.kind === 'rotate' ? rotate : revoke).mutate(confirm.src, { onSettled: () => setConfirm(null) })} />}
    </div>
  );
}

function CreateSource({ onClose, onCreated }: { onClose: () => void; onCreated: (s: DataSource) => void }) {
  const [f, setF] = useState({ name: '', type: 'firewall', description: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const create = useAction<typeof f, DataSource>({ method: 'POST', path: '/api/v1/data-sources', invalidate: ['sources'], onDone: onCreated });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErrors({ name: 'Enter a name.' });
    create.mutate(f, { onError: (err) => err instanceof ApiError && setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.issue]))) });
  };
  return (
    <Overlay title="New data source" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <Input label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} autoFocus />
        <Input label="Source type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} error={errors.type} hint="For example: firewall, auth-service, synthetic" />
        <Input label="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} error={errors.description} />
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={create.isPending}>Create</Button></div>
      </form>
    </Overlay>
  );
}

function TokenReveal({ source, onClose }: { source: DataSource; onClose: () => void }) {
  const toast = useToast();
  const curl = `curl -X POST ${window.location.origin}/api/v1/ingest/events \\\n  -H "Authorization: Bearer ${source.token}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"event_type":"auth.login.failure","src_ip":"203.0.113.10","username":"root"}'`;
  const copy = (t: string) => navigator.clipboard?.writeText(t).then(() => toast.success('Copied'), () => toast.error(null));
  return (
    <Overlay wide title={`Ingestion token for ${source.name}`} onClose={onClose} footer={<Button onClick={onClose}>I have stored the token</Button>}>
      <div className="space-y-3">
        <p role="alert" className="rounded-md border border-warning/40 bg-warning/10 p-3 text-sm text-warning">Copy this token now. It is stored only as a hash and cannot be shown again.</p>
        <div className="flex items-center gap-2"><code aria-label="Ingestion token" className="min-w-0 flex-1 break-all rounded-md border border-border bg-bg p-2 font-mono text-xs">{source.token}</code><Button variant="secondary" onClick={() => copy(source.token ?? '')}><Copy aria-hidden className="size-4" /> Copy</Button></div>
        <h3 className="text-sm font-semibold">Example request</h3>
        <CodeBlock label="Example curl request" text={curl} />
        <Button variant="ghost" onClick={() => copy(curl)}><Copy aria-hidden className="size-4" /> Copy example</Button>
      </div>
    </Overlay>
  );
}

// ---------- Audit logs ----------

export function Audit() {
  const [sp, set] = useFilters();
  const range = rangeFromParams(sp, '7d');
  const f = { action: sp.get('action') ?? '', target_type: sp.get('target_type') ?? '', actor_id: sp.get('actor_id') ?? '' };
  const [action, setAction] = useState(f.action);
  const page = Number(sp.get('page') ?? 1);
  const [open, setOpen] = useState<AuditLog | null>(null);
  const users = useQuery({ queryKey: ['users'], queryFn: () => api<Page<User>>('/api/v1/users') });
  const query = useQuery({ queryKey: ['audit', sp.toString()], placeholderData: keepPreviousData, queryFn: () => api<Page<AuditLog>>(`/api/v1/audit-logs${qs({ ...f, ...resolveRange(range), page, page_size: 50 })}`) });
  return (
    <div className="space-y-4">
      <form className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-4" onSubmit={(e) => { e.preventDefault(); set({ action }); }}>
        <TimeRangePicker value={range} onChange={(r) => set(rangeToParams(r))} />
        <Select label="Actor" value={f.actor_id} onChange={(e) => set({ actor_id: e.target.value })} className="w-44"><option value="">Anyone</option>{users.data?.items.map((u) => <option key={u.id} value={u.id}>{u.display_name}</option>)}</Select>
        <Input label="Action contains" value={action} onChange={(e) => setAction(e.target.value)} placeholder="alert., rule.updated…" className="w-48" />
        <Select label="Target" value={f.target_type} onChange={(e) => set({ target_type: e.target.value })} className="w-40"><option value="">Any</option>{['alert', 'incident', 'rule', 'data_source', 'user', 'settings'].map((t) => <option key={t} value={t}>{humanize(t)}</option>)}</Select>
        <Button type="submit">Search</Button>
      </form>
      <Q query={query}>{(d) => d.items.length === 0 ? <EmptyState title="No audit entries match" description="Try a wider time range." /> : (
        <>
          <Table caption="Audit log" rows={d.items} rowKey={(a) => a.id} onRowClick={setOpen} columns={[
            { header: `Timestamp (${TIMEZONE})`, cell: (a) => fmtTime(a.created_at), className: 'whitespace-nowrap font-mono text-xs' },
            { header: 'Actor', cell: (a) => a.actor?.display_name ?? <span className="text-muted">Unauthenticated</span> },
            { header: 'Action', cell: (a) => <span className="font-mono text-xs">{a.action}</span> },
            { header: 'Target', cell: (a) => <span className="font-mono text-xs">{a.target_type}:{a.target_id.slice(0, 24)}</span> },
            { header: 'Summary', cell: (a) => <span className="line-clamp-1 max-w-md text-xs text-muted">{a.after_summary ? JSON.stringify(a.after_summary) : ''}</span> },
          ]} />
          <Pagination page={d.page} onPage={(p) => set({ page: p }, true)} />
        </>
      )}</Q>
      {open && (
        <Overlay side title={open.action} onClose={() => setOpen(null)}>
          <div className="space-y-4">
            <KV items={[['Time', fmtTime(open.created_at)], ['Actor', open.actor?.display_name ?? 'Unauthenticated'], ['Target type', open.target_type], ['Target ID', <span className="font-mono text-xs">{open.target_id}</span>]]} />
            <div><h3 className="mb-1 text-sm font-semibold">Before</h3><CodeBlock label="Before" text={JSON.stringify(open.before_summary ?? {}, null, 2)} /></div>
            <div><h3 className="mb-1 text-sm font-semibold">After</h3><CodeBlock label="After" text={JSON.stringify(open.after_summary ?? {}, null, 2)} /></div>
          </div>
        </Overlay>
      )}
    </div>
  );
}

// ---------- System health ----------

export function Health() {
  const query = useQuery({ queryKey: ['system-health'], refetchInterval: 5000, queryFn: () => api<SystemHealth>('/api/v1/system/health') });
  return (
    <Q query={query}>{(h) => (
      <div className="space-y-4">
        <p className="text-xs text-muted">Updated {fmtTime(h.generated_at)} ({TIMEZONE}) · refreshes every 5 s · mode: {h.mode} · uptime {Math.floor(h.uptime_seconds / 60)} min</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {h.services.map((s) => <Card key={s.name} title={s.name}><p className={`text-lg font-semibold capitalize ${s.status === 'ok' ? 'text-success' : 'text-danger'}`}>{s.status}</p></Card>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['Events accepted', 'events_accepted'], ['Events processed', 'events_processed'], ['Processing failures', 'processing_failures'], ['Alerts created', 'alerts_created'],
            ['Duplicates skipped', 'events_duplicate'], ['Events rejected', 'events_rejected'], ['Rule matches', 'detections']].map(([label, key]) => (
            <Card key={key} title={label}><p className="text-2xl font-semibold">{fmtNumber(h.counters[key!] ?? 0)}</p><p className="text-xs text-muted">since start</p></Card>
          ))}
          <Card title="Dead-letter queue"><p className={`text-2xl font-semibold ${h.bus.dlq > 0 ? 'text-warning' : ''}`}>{fmtNumber(h.bus.dlq)}</p><p className="text-xs text-muted">messages</p></Card>
        </div>
        <Card title="Consumer lag">
          <Table caption="Consumer groups" rows={h.bus.groups} rowKey={(g) => g.group} columns={[
            { header: 'Consumer group', cell: (g) => g.group }, { header: 'Topic', cell: (g) => <span className="font-mono text-xs">{g.topic}</span> },
            { header: 'Lag', cell: (g) => fmtNumber(g.lag), className: 'text-right' }, { header: 'Processed', cell: (g) => fmtNumber(g.processed), className: 'text-right' },
            { header: 'Failed', cell: (g) => fmtNumber(g.failed), className: 'text-right' },
          ]} />
        </Card>
        <Card title="Operational dashboards">
          <p className="text-sm text-muted">API latency histograms and all counters are exposed at <a className="text-primary hover:underline" href="/metrics" target="_blank" rel="noreferrer">/metrics</a> in Prometheus format. With the Docker stack running, Prometheus is at localhost:9090 and Grafana at localhost:3000.</p>
          <p className="mt-2 text-sm text-muted">AI Copilot: {h.ai.enabled ? 'enabled' : 'disabled'} · provider {h.ai.provider} · <Link to="/settings" className="text-primary hover:underline">settings</Link></p>
        </Card>
      </div>
    )}</Q>
  );
}

// ---------- Settings (AI + users) ----------

function Toggle({ label, checked, onChange, hint, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint: string; disabled: boolean }) {
  return (
    <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-0.5 size-4" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span><span className="block">{label}</span><span className="block text-xs text-muted">{hint}</span></span></label>
  );
}

export function Settings() {
  const me = useMe();
  const settings = useQuery({ queryKey: ['settings'], queryFn: () => api<SettingsT>('/api/v1/settings') });
  const users = useQuery({ queryKey: ['users'], queryFn: () => api<Page<User>>('/api/v1/users') });
  const patchSettings = useAction({ method: 'PATCH', path: '/api/v1/settings', success: 'Settings saved', invalidate: ['settings', 'system-health'] });
  const patchUser = useAction<{ id: string; body: Partial<User> }>({ method: 'PATCH', path: (x) => `/api/v1/users/${x.id}`, success: 'User updated', invalidate: ['users', 'assignable'] });
  const [creating, setCreating] = useState(false);
  const [deactivate, setDeactivate] = useState<User | null>(null);
  return (
    <div className="space-y-4">
      <Card title="AI Copilot">
        <Q query={settings}>{(s) => (
          <div className="space-y-4">
            <KV items={[['Provider', s.ai.provider], ['Model', s.ai.model], ['API key', s.ai.api_key_configured ? 'Configured (never displayed)' : 'Not configured']]} />
            <p className="text-xs text-muted">Provider, model and key are set through environment variables (AI_PROVIDER, AI_MODEL, AI_API_KEY) and take effect on restart.</p>
            <Toggle disabled={patchSettings.isPending} label="Enable AI features" checked={s.ai.enabled} onChange={(v) => patchSettings.mutate({ ai: { enabled: v } })} hint="When off, every AI endpoint returns “disabled” and the Copilot is hidden." />
            <Toggle disabled={patchSettings.isPending} label="Allow read-only viewers to use the Copilot" checked={s.ai.viewer_enabled} onChange={(v) => patchSettings.mutate({ ai: { viewer_enabled: v } })} hint="Viewers can then request summaries of records they can already read." />
          </div>
        )}</Q>
      </Card>
      <Card title="Users" actions={<Button onClick={() => setCreating(true)}>New user</Button>}>
        <Q query={users}>{(d) => (
          <Table caption="Users" rows={d.items} rowKey={(u) => u.id} columns={[
            { header: 'Name', cell: (u) => u.display_name }, { header: 'Email', cell: (u) => u.email },
            { header: 'Role', cell: (u) => (
              <Select label={`Role for ${u.display_name}`} hideLabel value={u.role} disabled={u.id === me.id || !u.is_active} onChange={(e) => patchUser.mutate({ id: u.id, body: { role: e.target.value as Role } })} className="w-32">
                <option value="admin">Admin</option><option value="analyst">Analyst</option><option value="viewer">Viewer</option>
              </Select>) },
            { header: 'Status', cell: (u) => <span className={u.is_active ? 'text-success' : 'text-muted'}>{u.is_active ? 'Active' : 'Deactivated'}</span> },
            { header: 'Actions', cell: (u) => u.id === me.id ? <span className="text-xs text-muted">You</span> : u.is_active
              ? <Button variant="ghost" onClick={() => setDeactivate(u)}>Deactivate</Button>
              : <Button variant="secondary" onClick={() => patchUser.mutate({ id: u.id, body: { is_active: true } })}>Reactivate</Button> },
          ]} />
        )}</Q>
      </Card>
      {creating && <CreateUser onClose={() => setCreating(false)} />}
      {deactivate && <Confirm danger title={`Deactivate ${deactivate.display_name}?`} confirmLabel="Deactivate" message="They are signed out immediately and cannot sign in until reactivated." loading={patchUser.isPending}
        onClose={() => setDeactivate(null)} onConfirm={() => patchUser.mutate({ id: deactivate.id, body: { is_active: false } }, { onSettled: () => setDeactivate(null) })} />}
    </div>
  );
}

function CreateUser({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ email: '', display_name: '', role: 'analyst', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const create = useAction<typeof f>({ method: 'POST', path: '/api/v1/users', success: 'User created', invalidate: ['users', 'assignable'], onDone: onClose });
  const submit = (e: FormEvent) => { e.preventDefault(); setErrors({}); create.mutate(f, { onError: (err) => err instanceof ApiError && setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.issue]))) }); };
  return (
    <Overlay title="New user" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <Input label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} autoFocus />
        <Input label="Display name" value={f.display_name} onChange={(e) => setF({ ...f, display_name: e.target.value })} error={errors.display_name} />
        <Select label="Role" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} error={errors.role}><option value="admin">Admin</option><option value="analyst">Analyst</option><option value="viewer">Viewer</option></Select>
        <Input label="Initial password" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} hint="At least 10 characters" />
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={create.isPending}>Create user</Button></div>
      </form>
    </Overlay>
  );
}
