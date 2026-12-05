import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { fmtNumber, fmtTime, qs, resolveRange, TIMEZONE, type TimeRange } from '../lib/format';
import { SEVERITIES, INCIDENT_STATUSES, type Alert, type Page, type SystemHealth, type TermCount } from '../lib/types';
import { Q, TimeRangePicker, rangeToParams } from '../components/Common';
import { Card, Table } from '../components/ui/Table';
import { SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Form';
import { EmptyState } from '../components/ui/States';
import { TermBars, TimeBars } from '../components/Bars';
import { useCan } from '../lib/session';

interface Summary { total_events: number; active_alerts_by_severity: Record<string, number>; incidents_by_status: Record<string, number> }
interface Dash { summary: Summary; trends: { interval: string; buckets: { ts: string; count: number }[] }; top: { src_ips: TermCount[]; event_types: TermCount[] }; recent: Page<Alert>; at: string }

export function Overview() {
  const [range, setRange] = useState<TimeRange>({ preset: '1h' });
  const [every, setEvery] = useState(30_000);
  const nav = useNavigate();
  const can = useCan();
  const rangeQS = qs(rangeToParams(range));
  const join = (path: string, extra: Record<string, string>) => path + qs({ ...rangeToParams(range), ...extra });

  const dash = useQuery({
    queryKey: ['dashboard', range],
    refetchInterval: every || false,
    queryFn: async (): Promise<Dash> => {
      const r = qs(resolveRange(range)); // resolved at fetch time; the selected range itself never changes on refresh
      const [summary, trends, top, recent] = await Promise.all([
        api<Summary>(`/api/v1/dashboard/summary${r}`), api<Dash['trends']>(`/api/v1/dashboard/event-trends${r}`),
        api<Dash['top']>(`/api/v1/dashboard/top-sources${r}`), api<Page<Alert>>('/api/v1/dashboard/recent-alerts'),
      ]);
      return { summary, trends, top, recent, at: new Date().toISOString() };
    },
  });
  const health = useQuery({ queryKey: ['system-health'], enabled: can('system:view'), refetchInterval: every || false, queryFn: () => api<SystemHealth>('/api/v1/system/health') });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <TimeRangePicker value={range} onChange={setRange} />
        <div className="flex items-end gap-2">
          <Select label="Auto-refresh" value={every} onChange={(e) => setEvery(Number(e.target.value))} className="w-32">
            <option value={0}>Off</option><option value={10000}>10 s</option><option value={30000}>30 s</option><option value={60000}>60 s</option>
          </Select>
          <Button variant="secondary" onClick={() => { void dash.refetch(); void health.refetch(); }} loading={dash.isFetching}>
            <RefreshCw aria-hidden className="size-4" /> Refresh
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted" aria-live="polite">
        {dash.data ? `Last updated ${fmtTime(dash.data.at)} (${TIMEZONE})` : 'Loading…'}{dash.isError && dash.data ? ' — refresh failed, showing previous data' : ''}
      </p>

      <Q query={dash}>{(d) => (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Total events">
              <Link to={`/events${rangeQS}`} className="text-3xl font-semibold hover:text-primary">{fmtNumber(d.summary.total_events)}</Link>
              <p className="mt-1 text-xs text-muted">in the selected range</p>
            </Card>
            <Card title="Active alerts by severity">
              <ul className="flex flex-wrap gap-2">
                {SEVERITIES.map((s) => (
                  <li key={s}><Link to={`/alerts?severity=${s}&status=active`} className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 hover:bg-elevated">
                    <SeverityBadge severity={s} /><span className="text-sm font-semibold">{d.summary.active_alerts_by_severity[s] ?? 0}</span>
                  </Link></li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">New and in-progress alerts, all time</p>
            </Card>
            <Card title="Incidents by status">
              <ul className="flex flex-wrap gap-2">
                {INCIDENT_STATUSES.map((s) => (
                  <li key={s}><Link to={`/incidents?status=${s}`} className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 hover:bg-elevated">
                    <StatusBadge status={s} /><span className="text-sm font-semibold">{d.summary.incidents_by_status[s] ?? 0}</span>
                  </Link></li>
                ))}
              </ul>
            </Card>
          </div>

          <Card title={`Events over time (per ${d.trends.interval})`}>
            <TimeBars buckets={d.trends.buckets} onSelect={(from, to) => nav(`/events${qs({ range: 'custom', from, to })}`)} />
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Top source IPs"><TermBars label="Top source IPs" items={d.top.src_ips} onSelect={(t) => nav(join('/events', { src_ip: t }))} /></Card>
            <Card title="Top event types"><TermBars label="Top event types" items={d.top.event_types} onSelect={(t) => nav(join('/events', { event_type: t }))} /></Card>
          </div>

          <Card title="Recent alerts" actions={<Link to="/alerts" className="text-xs text-primary hover:underline">View all</Link>}>
            {d.recent.items.length === 0 ? (
              <EmptyState title="No alerts yet" description="Generate demo events with: make demo-data" />
            ) : (
              <Table caption="Recent alerts" rows={d.recent.items} rowKey={(a) => a.id} onRowClick={(a) => nav(`/alerts/${a.id}`)} columns={[
                { header: 'Severity', cell: (a) => <SeverityBadge severity={a.severity} /> },
                { header: 'Title', cell: (a) => a.title },
                { header: 'Status', cell: (a) => <StatusBadge status={a.status} /> },
                { header: 'Last seen', cell: (a) => fmtTime(a.last_seen), className: 'whitespace-nowrap' },
              ]} />
            )}
          </Card>
        </>
      )}</Q>

      {can('system:view') && health.data && (
        <Card title="Pipeline health" actions={<Link to="/system" className="text-xs text-primary hover:underline">Details</Link>}>
          <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <li><span className="text-muted">Status</span> <strong className="capitalize">{health.data.status}</strong></li>
            {health.data.bus.groups.map((g) => <li key={g.group}><span className="text-muted">{g.group} lag</span> <strong>{fmtNumber(g.lag)}</strong></li>)}
            <li><span className="text-muted">Dead-letter</span> <strong>{fmtNumber(health.data.bus.dlq)}</strong></li>
            <li><span className="text-muted">Processing failures</span> <strong>{fmtNumber(health.data.counters.processing_failures ?? 0)}</strong></li>
          </ul>
        </Card>
      )}
    </div>
  );
}
