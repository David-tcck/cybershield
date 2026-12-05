import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAction, useFilters } from '../lib/hooks';
import { fmtNumber, fmtTime, humanize, qs } from '../lib/format';
import { ALERT_STATUSES, ALERT_TRANSITIONS, SEVERITIES, type Alert, type AlertDetail as Detail, type AlertStatus, type Incident, type Page, type Rule, type SecurityEvent } from '../lib/types';
import { Q } from '../components/Common';
import { Card, KV, Pagination, Table } from '../components/ui/Table';
import { SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Form';
import { EmptyState } from '../components/ui/States';
import { Confirm, Overlay } from '../components/ui/Overlay';
import { useCan } from '../lib/session';
import { CopilotPanel } from '../components/CopilotPanel';
import { CreateIncident, History, Notes, useAssignable } from '../components/Shared';
import { EventDrawer } from './Events';

export function Alerts() {
  const [sp, set] = useFilters();
  const nav = useNavigate();
  const f = { status: sp.get('status') ?? '', severity: sp.get('severity') ?? '', rule_id: sp.get('rule_id') ?? '', assignee_id: sp.get('assignee_id') ?? '', q: sp.get('q') ?? '', sort: sp.get('sort') ?? '-last_seen' };
  const [q, setQ] = useState(f.q);
  const page = Number(sp.get('page') ?? 1);
  const query = useQuery({ queryKey: ['alerts', sp.toString()], placeholderData: keepPreviousData, refetchInterval: 15_000, queryFn: () => api<Page<Alert>>(`/api/v1/alerts${qs({ ...f, page, page_size: 50 })}`) });
  const rules = useQuery({ queryKey: ['rules'], queryFn: () => api<Page<Rule>>('/api/v1/rules') });
  const people = useAssignable();
  const active = !!(f.status || f.severity || f.rule_id || f.assignee_id || f.q);
  return (
    <div className="space-y-4">
      <form className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-4" onSubmit={(e) => { e.preventDefault(); set({ q }); }}>
        <Input label="Search" placeholder="Title or rule…" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-48 flex-1" />
        <Select label="Status" value={f.status} onChange={(e) => set({ status: e.target.value })} className="w-40">
          <option value="">Any</option><option value="active">Active (new + in progress)</option>{ALERT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </Select>
        <Select label="Severity" value={f.severity} onChange={(e) => set({ severity: e.target.value })} className="w-32">
          <option value="">Any</option>{SEVERITIES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </Select>
        <Select label="Rule" value={f.rule_id} onChange={(e) => set({ rule_id: e.target.value })} className="w-48">
          <option value="">Any</option>{rules.data?.items.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </Select>
        <Select label="Assignee" value={f.assignee_id} onChange={(e) => set({ assignee_id: e.target.value })} className="w-40">
          <option value="">Anyone</option><option value="none">Unassigned</option>{people.data?.items.map((u) => <option key={u.id} value={u.id}>{u.display_name}</option>)}
        </Select>
        <Select label="Sort" value={f.sort} onChange={(e) => set({ sort: e.target.value })} className="w-40">
          <option value="-last_seen">Last seen (newest)</option><option value="last_seen">Last seen (oldest)</option><option value="-severity">Severity (highest)</option><option value="severity">Severity (lowest)</option>
        </Select>
        <Button type="submit">Search</Button>
        {active && <Button type="button" variant="ghost" onClick={() => { setQ(''); set({ status: '', severity: '', rule_id: '', assignee_id: '', q: '' }); }}>Clear</Button>}
      </form>
      <Q query={query}>{(d) => d.items.length === 0 ? (
        <EmptyState title={active ? 'No alerts match these filters' : 'No alerts yet'} description={active ? 'Remove a filter to see more.' : 'Alerts appear when a detection rule matches. Generate demo events with: make demo-data'} />
      ) : (
        <>
          <Table caption="Alerts" rows={d.items} rowKey={(a) => a.id} onRowClick={(a) => nav(`/alerts/${a.id}`)} columns={[
            { header: 'Severity', cell: (a) => <SeverityBadge severity={a.severity} /> },
            { header: 'Title', cell: (a) => <Link to={`/alerts/${a.id}`} onClick={(e) => e.stopPropagation()} className="hover:text-primary">{a.title}</Link> },
            { header: 'Status', cell: (a) => <StatusBadge status={a.status} /> },
            { header: 'Source', cell: (a) => <span className="font-mono text-xs">{String(a.source_entities.src_ip ?? a.source_entities.username ?? '—')}</span> },
            { header: 'First seen', cell: (a) => fmtTime(a.first_seen), className: 'whitespace-nowrap text-xs' },
            { header: 'Last seen', cell: (a) => fmtTime(a.last_seen), className: 'whitespace-nowrap text-xs' },
            { header: 'Count', cell: (a) => fmtNumber(a.occurrence_count), className: 'text-right' },
            { header: 'Assignee', cell: (a) => a.assignee?.display_name ?? <span className="text-muted">Unassigned</span> },
          ]} />
          <Pagination page={d.page} onPage={(p) => set({ page: p }, true)} />
        </>
      )}</Q>
    </div>
  );
}

const STATUS_HELP: Partial<Record<AlertStatus, string>> = {
  false_positive: 'Marking as False Positive closes the alert as benign. The detection rule is not changed. Add a note explaining the benign cause.',
  resolved: 'Resolving closes the alert. It can be reopened later.',
};

export function AlertDetail() {
  const { alertId = '' } = useParams();
  const can = useCan();
  const edit = can('alerts:edit');
  const query = useQuery({ queryKey: ['alert', alertId], queryFn: () => api<Detail>(`/api/v1/alerts/${alertId}`) });
  const people = useAssignable();
  const inv = ['alert', 'alerts', 'dashboard'];
  const patch = useAction({ method: 'PATCH', path: `/api/v1/alerts/${alertId}`, success: 'Alert updated', invalidate: inv });
  const assign = useAction({ method: 'POST', path: `/api/v1/alerts/${alertId}/assign`, success: 'Assignment saved', invalidate: inv });
  const [note, setNote] = useState('');
  const addNote = useAction({ method: 'POST', path: `/api/v1/alerts/${alertId}/notes`, success: 'Note added', invalidate: ['alert'], onDone: () => setNote('') });
  const [confirm, setConfirm] = useState<AlertStatus | null>(null);
  const [creating, setCreating] = useState(false);
  const [linking, setLinking] = useState(false);
  const [event, setEvent] = useState<SecurityEvent | null>(null);

  return (
    <Q query={query}>{(a) => (
      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link to="/alerts" className="hover:text-text">Alerts</Link> / <span className="text-text">{a.title}</span></nav>
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{a.title}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted"><SeverityBadge severity={a.severity} /><StatusBadge status={a.status} /><span className="font-mono text-xs">{a.id}</span></p>
          </div>
          {edit && (
            <div className="flex flex-wrap items-end gap-2">
              <Select label="Assignee" value={a.assignee?.id ?? ''} onChange={(e) => assign.mutate({ assignee_id: e.target.value || null })} className="w-44">
                <option value="">Unassigned</option>{people.data?.items.map((u) => <option key={u.id} value={u.id}>{u.display_name}</option>)}
              </Select>
              {ALERT_TRANSITIONS[a.status].map((s) => (
                <Button key={s} variant={s === 'in_progress' ? 'primary' : 'secondary'} onClick={() => (STATUS_HELP[s] ? setConfirm(s) : patch.mutate({ status: s }))}>
                  {s === 'in_progress' ? (a.status === 'new' ? 'Start investigating' : 'Reopen') : `Mark ${humanize(s).toLowerCase()}`}
                </Button>
              ))}
              {can('incidents:edit') && <><Button variant="secondary" onClick={() => setCreating(true)}>Create incident</Button><Button variant="secondary" onClick={() => setLinking(true)}>Link to incident</Button></>}
            </div>
          )}
        </header>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Summary" className="lg:col-span-2">
            <KV items={[
              ['Rule', <Link className="text-primary hover:underline" to="/rules">{a.rule_name}</Link>], ['Rule version', `v${a.rule_version}`],
              ['First seen', fmtTime(a.first_seen)], ['Last seen', fmtTime(a.last_seen)], ['Occurrences', fmtNumber(a.occurrence_count)],
              ['Assignee', a.assignee?.display_name ?? 'Unassigned'],
              ['Incidents', a.incidents.length === 0 ? 'Not linked' : <span className="flex flex-wrap gap-2">{a.incidents.map((i) => <Link key={i.id} className="text-primary hover:underline" to={`/incidents/${i.id}`}>{i.title}</Link>)}</span>],
            ]} />
          </Card>
          <Card title="Entities">
            <KV items={Object.entries(a.source_entities).map(([k, v]) => [humanize(k), <Link className="font-mono text-xs text-primary hover:underline" to={`/events${qs({ [k]: String(v), range: '7d' })}`}>{String(v)}</Link>])} />
          </Card>
        </div>

        <Card title="Why this alert fired">
          <p className="text-sm">{a.rule_explanation}</p>
          <h3 className="mb-1 mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Matched values</h3>
          <KV items={Object.entries(a.matched_values).map(([k, v]) => [humanize(k), <span className="font-mono text-xs">{Array.isArray(v) ? v.join(', ') : String(v)}</span>])} />
        </Card>

        <Card title={`Evidence events (${a.evidence_events.length})`}>
          {a.evidence_events.length === 0 ? <p className="text-sm text-muted">Evidence events are no longer retained.</p> : (
            <Table caption="Evidence events in time order" rows={a.evidence_events} rowKey={(e) => e.event_id} onRowClick={setEvent} columns={[
              { header: 'Timestamp', cell: (e) => fmtTime(e.occurred_at), className: 'whitespace-nowrap font-mono text-xs' },
              { header: 'Event type', cell: (e) => <span className="font-mono text-xs">{e.event_type}</span> },
              { header: 'Source IP', cell: (e) => <span className="font-mono text-xs">{e.src_ip ?? '—'}</span> },
              { header: 'Destination', cell: (e) => <span className="font-mono text-xs">{e.dst_ip ?? '—'}{e.dst_port !== undefined ? `:${e.dst_port}` : ''}</span> },
              { header: 'Username', cell: (e) => e.username ?? '—' },
              { header: 'Message', cell: (e) => <span className="line-clamp-1 max-w-xs">{e.message ?? '—'}</span> },
            ]} />
          )}
        </Card>

        {can('ai:use') && <Card title="AI Copilot"><CopilotPanel context={{ type: 'alert', id: a.id }} onUseAsNote={edit ? setNote : undefined} /></Card>}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Notes"><Notes notes={a.notes} canAdd={edit} draft={note} setDraft={setNote} saving={addNote.isPending} onAdd={() => addNote.mutate({ body: note })} /></Card>
          <Card title="History"><History items={a.history} /></Card>
        </div>

        {confirm && <Confirm title={`Mark as ${humanize(confirm).toLowerCase()}?`} message={STATUS_HELP[confirm]} confirmLabel="Confirm" loading={patch.isPending}
          onClose={() => setConfirm(null)} onConfirm={() => patch.mutate({ status: confirm }, { onSettled: () => setConfirm(null) })} />}
        {creating && <CreateIncident alertIds={[a.id]} defaults={{ title: a.title, severity: a.severity }} onClose={() => setCreating(false)} />}
        {linking && <LinkIncident alertId={a.id} onClose={() => setLinking(false)} />}
        {event && <EventDrawer event={event} onClose={() => setEvent(null)} />}
      </div>
    )}</Q>
  );
}

function LinkIncident({ alertId, onClose }: { alertId: string; onClose: () => void }) {
  const incidents = useQuery({ queryKey: ['incidents', 'open-list'], queryFn: () => api<Page<Incident>>('/api/v1/incidents?page_size=100') });
  const link = useAction({ method: 'POST', path: `/api/v1/alerts/${alertId}/link-incident`, success: 'Alert linked to incident', invalidate: ['alert', 'incidents', 'incident'], onDone: onClose });
  return (
    <Overlay title="Link to incident" onClose={onClose}>
      <Q query={incidents}>{(d) => {
        const open = d.items.filter((i) => i.status !== 'closed');
        return open.length === 0 ? <p className="text-sm text-muted">There are no open incidents. Create one instead.</p> : (
          <ul className="space-y-2">{open.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3">
              <span className="min-w-0"><span className="block truncate text-sm">{i.title}</span><span className="text-xs text-muted">{humanize(i.status)} · {i.linked_alert_count} alert(s)</span></span>
              <Button variant="secondary" loading={link.isPending} onClick={() => link.mutate({ incident_id: i.id })}>Link</Button>
            </li>))}
          </ul>
        );
      }}</Q>
    </Overlay>
  );
}
