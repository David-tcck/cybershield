import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { api } from '../lib/api';
import { useFilters } from '../lib/hooks';
import { fmtTime, qs, resolveRange } from '../lib/format';
import { SEVERITIES, type Alert, type Incident, type Page, type SecurityEvent } from '../lib/types';
import { CodeBlock, prettyJSON, Q, TimeRangePicker, rangeFromParams, rangeToParams } from '../components/Common';
import { KV, Pagination, Table } from '../components/ui/Table';
import { SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Form';
import { EmptyState } from '../components/ui/States';
import { Overlay } from '../components/ui/Overlay';
import { useToast } from '../components/ui/Toast';

const FIELDS = ['q', 'event_type', 'severity', 'src_ip', 'dst_ip', 'username', 'action'] as const;

export function Events() {
  const [sp, set] = useFilters();
  const range = rangeFromParams(sp, '24h');
  const filters = Object.fromEntries(FIELDS.map((f) => [f, sp.get(f) ?? ''])) as Record<(typeof FIELDS)[number], string>;
  const [draft, setDraft] = useState(filters);
  const page = Number(sp.get('page') ?? 1);
  const sort = sp.get('sort') ?? '-occurred_at';
  const [open, setOpen] = useState<SecurityEvent | null>(null);

  const query = useQuery({
    queryKey: ['events', sp.toString()],
    placeholderData: keepPreviousData,
    queryFn: () => api<Page<SecurityEvent>>(`/api/v1/events${qs({ ...filters, ...resolveRange(range), page, page_size: 50, sort })}`),
  });
  const active = FIELDS.some((f) => filters[f]);

  return (
    <div className="space-y-4">
      <form className="space-y-3 rounded-lg border border-border bg-surface p-4" onSubmit={(e) => { e.preventDefault(); set(draft); }}>
        <div className="flex flex-wrap items-end gap-3">
          <TimeRangePicker value={range} onChange={(r) => set(rangeToParams(r))} />
          <Input label="Keyword" placeholder="Search message, user, IP…" value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} className="min-w-56 flex-1" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Input label="Event type" value={draft.event_type} onChange={(e) => setDraft({ ...draft, event_type: e.target.value })} placeholder="auth.login.failure" />
          <Select label="Severity" value={draft.severity} onChange={(e) => setDraft({ ...draft, severity: e.target.value })}>
            <option value="">Any</option>{SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Input label="Source IP" value={draft.src_ip} onChange={(e) => setDraft({ ...draft, src_ip: e.target.value })} />
          <Input label="Destination IP" value={draft.dst_ip} onChange={(e) => setDraft({ ...draft, dst_ip: e.target.value })} />
          <Input label="Username" value={draft.username} onChange={(e) => setDraft({ ...draft, username: e.target.value })} />
          <Input label="Action" value={draft.action} onChange={(e) => setDraft({ ...draft, action: e.target.value })} placeholder="allow / deny" />
        </div>
        <div className="flex gap-2">
          <Button type="submit">Search</Button>
          {active && <Button type="button" variant="ghost" onClick={() => { const empty = Object.fromEntries(FIELDS.map((f) => [f, ''])) as typeof draft; setDraft(empty); set(empty); }}>Clear filters</Button>}
          <Select label="Sort" hideLabel value={sort} onChange={(e) => set({ sort: e.target.value })} className="ml-auto w-44">
            <option value="-occurred_at">Newest first</option><option value="occurred_at">Oldest first</option>
          </Select>
        </div>
      </form>

      <Q query={query}>{(d) => d.items.length === 0 ? (
        <EmptyState title="No events match" description={active ? 'Try widening the time range or removing a filter.' : 'No events in this time range. Generate demo events with: make demo-data'} />
      ) : (
        <>
          <Table caption="Security events" rows={d.items} rowKey={(e) => e.event_id} onRowClick={setOpen} columns={[
            { header: 'Timestamp', cell: (e) => fmtTime(e.occurred_at), className: 'whitespace-nowrap font-mono text-xs' },
            { header: 'Severity', cell: (e) => <SeverityBadge severity={e.severity} /> },
            { header: 'Event type', cell: (e) => <span className="font-mono text-xs">{e.event_type}</span> },
            { header: 'Source IP', cell: (e) => <span className="font-mono text-xs">{e.src_ip ?? '—'}</span> },
            { header: 'Destination', cell: (e) => <span className="font-mono text-xs">{e.dst_ip ?? '—'}{e.dst_port !== undefined ? `:${e.dst_port}` : ''}</span> },
            { header: 'Username', cell: (e) => e.username ?? '—' },
            { header: 'Action', cell: (e) => e.action ?? '—' },
          ]} />
          <Pagination page={d.page} onPage={(p) => set({ page: p }, true)} />
        </>
      )}</Q>
      {open && <EventDrawer event={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function EventDrawer({ event: e, onClose }: { event: SecurityEvent; onClose: () => void }) {
  const toast = useToast();
  const related = useQuery({ queryKey: ['event-related', e.event_id], queryFn: () => api<{ alerts: Alert[]; incidents: Incident[] }>(`/api/v1/events/${encodeURIComponent(e.event_id)}/related`) });
  const raw = prettyJSON(e.raw_payload);
  return (
    <Overlay side title={`Event ${e.event_type}`} onClose={onClose}>
      <div className="space-y-5">
        <KV items={[
          ['Event ID', <span className="font-mono text-xs">{e.event_id}</span>], ['Occurred', fmtTime(e.occurred_at)], ['Received', fmtTime(e.received_at)],
          ['Severity', <SeverityBadge severity={e.severity} />], ['Source IP', e.src_ip], ['Source port', e.src_port], ['Destination IP', e.dst_ip],
          ['Destination port', e.dst_port], ['Username', e.username], ['Action', e.action], ['Protocol', e.protocol], ['Message', e.message],
          ['Data source', <span className="font-mono text-xs">{e.source_id}</span>],
        ]} />
        <section>
          <div className="mb-1 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Raw payload</h3>
            <Button variant="ghost" onClick={() => navigator.clipboard?.writeText(raw).then(() => toast.success('Raw payload copied'), () => toast.error(null))}><Copy aria-hidden className="size-4" /> Copy</Button>
          </div>
          <CodeBlock label="Raw payload" text={raw} />
        </section>
        <section>
          <h3 className="mb-2 text-sm font-semibold">Related alerts and incidents</h3>
          <Q query={related}>{(r) => r.alerts.length + r.incidents.length === 0 ? <p className="text-sm text-muted">This event is not evidence for any alert.</p> : (
            <ul className="space-y-1.5 text-sm">
              {r.alerts.map((a) => <li key={a.id} className="flex items-center gap-2"><SeverityBadge severity={a.severity} /><Link className="text-primary hover:underline" to={`/alerts/${a.id}`}>{a.title}</Link></li>)}
              {r.incidents.map((i) => <li key={i.id} className="flex items-center gap-2"><StatusBadge status={i.status} /><Link className="text-primary hover:underline" to={`/incidents/${i.id}`}>{i.title}</Link></li>)}
            </ul>
          )}</Q>
        </section>
      </div>
    </Overlay>
  );
}
