import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { api } from '../lib/api';
import { useAction, useFilters } from '../lib/hooks';
import { fmtTime, humanize, qs } from '../lib/format';
import { INCIDENT_STATUSES, INCIDENT_TRANSITIONS, SEVERITIES, type AIAnswer, type Incident, type IncidentDetail as Detail, type IncidentStatus, type Page } from '../lib/types';
import { Q } from '../components/Common';
import { Card, KV, Pagination, Table } from '../components/ui/Table';
import { SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Form';
import { EmptyState } from '../components/ui/States';
import { Confirm } from '../components/ui/Overlay';
import { useToast } from '../components/ui/Toast';
import { useCan } from '../lib/session';
import { CopilotPanel } from '../components/CopilotPanel';
import { CreateIncident, History, Notes, useAssignable } from '../components/Shared';

export function Incidents() {
  const [sp, set] = useFilters();
  const nav = useNavigate();
  const can = useCan();
  const [creating, setCreating] = useState(false);
  const f = { status: sp.get('status') ?? '', severity: sp.get('severity') ?? '' };
  const page = Number(sp.get('page') ?? 1);
  const query = useQuery({ queryKey: ['incidents', sp.toString()], placeholderData: keepPreviousData, queryFn: () => api<Page<Incident>>(`/api/v1/incidents${qs({ ...f, page, page_size: 50 })}`) });
  const active = !!(f.status || f.severity);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-4">
        <Select label="Status" value={f.status} onChange={(e) => set({ status: e.target.value })} className="w-40">
          <option value="">Any</option>{INCIDENT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </Select>
        <Select label="Severity" value={f.severity} onChange={(e) => set({ severity: e.target.value })} className="w-32">
          <option value="">Any</option>{SEVERITIES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </Select>
        {can('incidents:edit') && <Button className="ml-auto" onClick={() => setCreating(true)}>New incident</Button>}
      </div>
      <Q query={query}>{(d) => d.items.length === 0 ? (
        <EmptyState title={active ? 'No incidents match these filters' : 'No incidents yet'} description="Create an incident from an alert to track an investigation." />
      ) : (
        <>
          <Table caption="Incidents" rows={d.items} rowKey={(i) => i.id} onRowClick={(i) => nav(`/incidents/${i.id}`)} columns={[
            { header: 'Incident ID', cell: (i) => <span className="font-mono text-xs">{i.id.slice(0, 8)}</span> },
            { header: 'Title', cell: (i) => <Link to={`/incidents/${i.id}`} onClick={(e) => e.stopPropagation()} className="hover:text-primary">{i.title}</Link> },
            { header: 'Severity', cell: (i) => <SeverityBadge severity={i.severity} /> },
            { header: 'Status', cell: (i) => <StatusBadge status={i.status} /> },
            { header: 'Owner', cell: (i) => i.owner?.display_name ?? '—' },
            { header: 'Alerts', cell: (i) => i.linked_alert_count, className: 'text-right' },
            { header: 'Created', cell: (i) => fmtTime(i.created_at), className: 'whitespace-nowrap text-xs' },
            { header: 'Updated', cell: (i) => fmtTime(i.updated_at), className: 'whitespace-nowrap text-xs' },
          ]} />
          <Pagination page={d.page} onPage={(p) => set({ page: p }, true)} />
        </>
      )}</Q>
      {creating && <CreateIncident onClose={() => setCreating(false)} />}
    </div>
  );
}

const KIND: Record<string, string> = { event: 'Event', alert: 'Alert', note: 'Note', status_change: 'Status', link: 'Link' };

export function IncidentDetail() {
  const { incidentId = '' } = useParams();
  const can = useCan();
  const toast = useToast();
  const edit = can('incidents:edit');
  const query = useQuery({ queryKey: ['incident', incidentId], queryFn: () => api<Detail>(`/api/v1/incidents/${incidentId}`) });
  const people = useAssignable();
  const inv = ['incident', 'incidents', 'dashboard', 'alert'];
  const patch = useAction({ method: 'PATCH', path: `/api/v1/incidents/${incidentId}`, success: 'Incident updated', invalidate: inv });
  const unlink = useAction<string>({ method: 'DELETE', path: (alertId) => `/api/v1/incidents/${incidentId}/alerts/${alertId}`, success: 'Alert unlinked', invalidate: inv });
  const [note, setNote] = useState('');
  const addNote = useAction({ method: 'POST', path: `/api/v1/incidents/${incidentId}/notes`, success: 'Note added', invalidate: ['incident'], onDone: () => setNote('') });
  const [confirm, setConfirm] = useState<IncidentStatus | null>(null);
  const [unlinking, setUnlinking] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  async function exportReport(title: string) {
    setExporting(true);
    try {
      const a = await api<AIAnswer>(`/api/v1/ai/incidents/${incidentId}/report`, { method: 'POST' });
      const url = URL.createObjectURL(new Blob([a.report_markdown ?? ''], { type: 'text/markdown' }));
      const link = document.createElement('a');
      link.href = url; link.download = `incident-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.md`; link.click();
      URL.revokeObjectURL(url);
      toast.success('Report draft downloaded. Review it before sharing.');
    } catch (e) { toast.error(e); } finally { setExporting(false); }
  }

  return (
    <Q query={query}>{(i) => (
      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link to="/incidents" className="hover:text-text">Incidents</Link> / <span className="text-text">{i.title}</span></nav>
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">{i.title}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted"><SeverityBadge severity={i.severity} /><StatusBadge status={i.status} /><span className="font-mono text-xs">{i.id}</span></p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            {edit && <>
              <Select label="Owner" value={i.owner?.id ?? ''} onChange={(e) => patch.mutate({ owner_id: e.target.value })} className="w-44">
                {!i.owner && <option value="">Unassigned</option>}{people.data?.items.map((u) => <option key={u.id} value={u.id}>{u.display_name}</option>)}
              </Select>
              {INCIDENT_TRANSITIONS[i.status].map((s) => <Button key={s} variant="secondary" onClick={() => (s === 'closed' || s === 'contained' ? setConfirm(s) : patch.mutate({ status: s }))}>{i.status === 'resolved' && s === 'investigating' ? 'Reopen' : `Mark ${humanize(s).toLowerCase()}`}</Button>)}
            </>}
            {can('ai:use') && <Button variant="secondary" loading={exporting} onClick={() => void exportReport(i.title)}><Download aria-hidden className="size-4" /> Export report (Markdown)</Button>}
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Overview" className="lg:col-span-2">
            <p className="mb-3 whitespace-pre-wrap text-sm">{i.description || <span className="text-muted">No description.</span>}</p>
            <KV items={[['Owner', i.owner?.display_name ?? 'Unassigned'], ['Created', fmtTime(i.created_at)], ['Updated', fmtTime(i.updated_at)], ['Resolved', fmtTime(i.resolved_at)]]} />
            {i.status === 'contained' && <p className="mt-3 rounded border border-border bg-elevated p-2 text-xs text-muted">“Contained” is a workflow label set by an analyst. This platform did not block any traffic or change any system.</p>}
          </Card>
          <Card title={`Linked alerts (${i.alerts.length})`}>
            {i.alerts.length === 0 ? <p className="text-sm text-muted">No alerts linked. Open an alert and choose “Link to incident”.</p> : (
              <ul className="space-y-2">{i.alerts.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-2">
                  <span className="min-w-0"><Link to={`/alerts/${a.id}`} className="block truncate text-sm text-primary hover:underline">{a.title}</Link><span className="mt-0.5 flex gap-1"><SeverityBadge severity={a.severity} /><StatusBadge status={a.status} /></span></span>
                  {edit && <Button variant="ghost" onClick={() => setUnlinking(a.id)}>Unlink</Button>}
                </li>))}
              </ul>
            )}
          </Card>
        </div>

        <Card title="Timeline">
          <ol className="space-y-1.5">
            {i.timeline.map((t, n) => (
              <li key={n} className="grid grid-cols-[10rem_4.5rem_1fr] items-baseline gap-2 text-sm">
                <span className="font-mono text-xs text-muted">{fmtTime(t.ts)}</span>
                <span className="text-xs font-medium uppercase tracking-wide text-muted">{KIND[t.kind] ?? t.kind}</span>
                <span className="min-w-0 break-words">{t.kind === 'alert' || t.kind === 'link' ? <Link className="hover:text-primary" to={`/alerts/${t.ref_id}`}>{t.summary}</Link> : t.summary}</span>
              </li>
            ))}
          </ol>
        </Card>

        {can('ai:use') && <Card title="AI Copilot"><CopilotPanel context={{ type: 'incident', id: i.id }} onUseAsNote={edit ? setNote : undefined} /></Card>}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Notes"><Notes notes={i.notes} canAdd={edit} draft={note} setDraft={setNote} saving={addNote.isPending} onAdd={() => addNote.mutate({ body: note })} /></Card>
          <Card title="History"><History items={i.history} /></Card>
        </div>

        {confirm && <Confirm title={`Mark incident as ${confirm}?`} loading={patch.isPending} onClose={() => setConfirm(null)}
          message={confirm === 'closed' ? 'A closed incident cannot be reopened.' : '“Contained” only records that containment was done manually elsewhere. This platform takes no containment action.'}
          danger={confirm === 'closed'} onConfirm={() => patch.mutate({ status: confirm }, { onSettled: () => setConfirm(null) })} />}
        {unlinking && <Confirm title="Unlink alert?" message="The alert stays open; it is only removed from this incident." confirmLabel="Unlink" loading={unlink.isPending}
          onClose={() => setUnlinking(null)} onConfirm={() => unlink.mutate(unlinking, { onSettled: () => setUnlinking(null) })} />}
      </div>
    )}</Q>
  );
}
