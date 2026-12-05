import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAction } from '../lib/hooks';
import { fmtNumber, fmtTime, humanize } from '../lib/format';
import { SEVERITIES, type Condition, type Page, type Rule, type RuleInput, type RuleTestResult, type Severity } from '../lib/types';
import { Q } from '../components/Common';
import { Table } from '../components/ui/Table';
import { SeverityBadge } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { Input, Select, Textarea } from '../components/ui/Form';
import { EmptyState } from '../components/ui/States';
import { Overlay } from '../components/ui/Overlay';
import { useCan } from '../lib/session';

const BLANK: RuleInput = { name: '', description: '', rule_type: 'threshold', event_type: '', conditions: [], aggregation_key: 'src_ip', distinct_field: 'dst_port', window_seconds: 300, threshold: 10, severity: 'medium', cooldown_seconds: 300, enabled: true };
const FIELDS = ['src_ip', 'dst_ip', 'src_port', 'dst_port', 'username', 'action', 'protocol', 'severity', 'message'];
const SAMPLE = JSON.stringify([{ event_type: 'auth.login.failure', src_ip: '203.0.113.10', username: 'root' }], null, 2);

export function Rules() {
  const can = useCan();
  const manage = can('rules:manage');
  const query = useQuery({ queryKey: ['rules'], queryFn: () => api<Page<Rule>>('/api/v1/rules') });
  const [editing, setEditing] = useState<Rule | 'new' | null>(null);
  const toggle = useAction<Rule>({ method: 'POST', path: (r) => `/api/v1/rules/${r.id}/${r.enabled ? 'disable' : 'enable'}`, success: 'Rule updated', invalidate: ['rules'] });
  return (
    <div className="space-y-4">
      {manage && <div className="flex justify-end"><Button onClick={() => setEditing('new')}><Plus aria-hidden className="size-4" /> New rule</Button></div>}
      <Q query={query}>{(d) => d.items.length === 0 ? <EmptyState title="No detection rules" description="Create a rule to start generating alerts." /> : (
        <Table caption="Detection rules" rows={d.items} rowKey={(r) => r.id} onRowClick={setEditing} columns={[
          { header: 'Enabled', cell: (r) => manage ? (
            <button type="button" role="switch" aria-checked={r.enabled} aria-label={`${r.name} enabled`} disabled={toggle.isPending}
              onClick={(e) => { e.stopPropagation(); toggle.mutate(r); }}
              className={`relative h-5 w-9 rounded-full transition ${r.enabled ? 'bg-success' : 'bg-border'}`}>
              <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${r.enabled ? 'left-4.5' : 'left-0.5'}`} />
            </button>) : (r.enabled ? 'On' : 'Off') },
          { header: 'Name', cell: (r) => <span><span className="block">{r.name}</span><span className="block max-w-xl text-xs text-muted">{r.explanation}</span></span> },
          { header: 'Severity', cell: (r) => <SeverityBadge severity={r.severity} /> },
          { header: 'Type', cell: (r) => humanize(r.rule_type) },
          { header: 'Version', cell: (r) => `v${r.version}` },
          { header: 'Last triggered', cell: (r) => fmtTime(r.last_triggered_at), className: 'whitespace-nowrap text-xs' },
          { header: 'Alerts', cell: (r) => fmtNumber(r.alert_count), className: 'text-right' },
        ]} />
      )}</Q>
      {editing && <RuleEditor rule={editing === 'new' ? null : editing} readOnly={!manage} onClose={() => setEditing(null)} />}
    </div>
  );
}

function RuleEditor({ rule, readOnly, onClose }: { rule: Rule | null; readOnly: boolean; onClose: () => void }) {
  const [f, setF] = useState<RuleInput>(rule ? { ...rule, conditions: rule.conditions ?? [], distinct_field: rule.distinct_field || 'dst_port' } : BLANK);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sample, setSample] = useState(SAMPLE);
  const [test, setTest] = useState<RuleTestResult | null>(null);
  const [testErr, setTestErr] = useState('');
  const [testing, setTesting] = useState(false);
  const up = <K extends keyof RuleInput>(k: K, v: RuleInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const body = (): RuleInput => ({ ...f, name: f.name.trim(), distinct_field: f.rule_type === 'distinct_count' ? f.distinct_field : undefined,
    conditions: f.conditions.map((c) => ({ ...c, value: c.op === 'in' ? String(c.value).split(',').map((s) => s.trim()).filter(Boolean) : c.value })) });
  const fail = (e: unknown) => { if (e instanceof ApiError) setErrors(Object.fromEntries(e.details.map((d) => [d.field, d.issue]))); };
  const save = useAction<RuleInput, Rule>({ method: rule ? 'PATCH' : 'POST', path: rule ? `/api/v1/rules/${rule.id}` : '/api/v1/rules', success: rule ? 'Rule saved as a new version' : 'Rule created', invalidate: ['rules'], onDone: onClose });
  const submit = (e: FormEvent) => { e.preventDefault(); setErrors({}); save.mutate(body(), { onError: fail }); };

  async function runTest() {
    setTestErr(''); setTest(null);
    let events: unknown;
    try { events = JSON.parse(sample); } catch { return setTestErr('Sample events must be valid JSON (an array of event objects).'); }
    if (!Array.isArray(events)) return setTestErr('Sample events must be a JSON array.');
    setTesting(true);
    try { setTest(await api<RuleTestResult>('/api/v1/rules/draft/test', { method: 'POST', body: { rule: body(), events } })); }
    catch (e) { fail(e); setTestErr(e instanceof ApiError ? `${e.message} ${e.details.map((d) => `${d.field}: ${d.issue}`).join('; ')}` : 'Test failed.'); }
    finally { setTesting(false); }
  }
  const setCond = (i: number, patch: Partial<Condition>) => up('conditions', f.conditions.map((c, n) => (n === i ? { ...c, ...patch } : c)));

  return (
    <Overlay side title={rule ? `${readOnly ? 'Rule' : 'Edit rule'}: ${rule.name}` : 'New detection rule'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {rule && <p className="rounded-md border border-border bg-elevated p-3 text-sm">{rule.explanation}</p>}
        <fieldset disabled={readOnly} className="space-y-3">
          <Input label="Name" value={f.name} onChange={(e) => up('name', e.target.value)} error={errors.name} maxLength={120} />
          <Input label="Description" value={f.description} onChange={(e) => up('description', e.target.value)} error={errors.description} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Rule type" value={f.rule_type} onChange={(e) => up('rule_type', e.target.value as RuleInput['rule_type'])} error={errors.rule_type}>
              <option value="threshold">Threshold (count events)</option><option value="distinct_count">Distinct count (count different values)</option>
            </Select>
            <Input label="Event type" value={f.event_type} onChange={(e) => up('event_type', e.target.value)} error={errors.event_type} placeholder="auth.login.failure" hint="Use a trailing * for a prefix, e.g. auth.*" />
            <Select label="Group by" value={f.aggregation_key} onChange={(e) => up('aggregation_key', e.target.value)} error={errors.aggregation_key}>
              {['src_ip', 'username', 'dst_ip', 'source_id'].map((k) => <option key={k} value={k}>{k}</option>)}
            </Select>
            {f.rule_type === 'distinct_count' && <Select label="Count distinct values of" value={f.distinct_field} onChange={(e) => up('distinct_field', e.target.value)} error={errors.distinct_field}>{FIELDS.map((k) => <option key={k} value={k}>{k}</option>)}</Select>}
            <Input label="Threshold" type="number" min={1} value={f.threshold} onChange={(e) => up('threshold', Number(e.target.value))} error={errors.threshold} />
            <Input label="Window (seconds)" type="number" min={1} value={f.window_seconds} onChange={(e) => up('window_seconds', Number(e.target.value))} error={errors.window_seconds} />
            <Select label="Severity" value={f.severity} onChange={(e) => up('severity', e.target.value as Severity)} error={errors.severity}>{SEVERITIES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</Select>
            <Input label="Cooldown (seconds)" type="number" min={0} value={f.cooldown_seconds} onChange={(e) => up('cooldown_seconds', Number(e.target.value))} error={errors.cooldown_seconds} hint="No new alert for the same group during this time" />
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-muted">Conditions (all must match)</p>
            {f.conditions.map((c, i) => (
              <div key={i} className="mb-2 flex items-end gap-2">
                <Select label="Field" hideLabel value={c.field} onChange={(e) => setCond(i, { field: e.target.value })} className="w-32">{FIELDS.map((k) => <option key={k} value={k}>{k}</option>)}</Select>
                <Select label="Operator" hideLabel value={c.op} onChange={(e) => setCond(i, { op: e.target.value as Condition['op'] })} className="w-28">
                  <option value="eq">is</option><option value="neq">is not</option><option value="in">is one of</option><option value="contains">contains</option><option value="cidr">in CIDR</option>
                </Select>
                <Input label="Value" hideLabel value={Array.isArray(c.value) ? c.value.join(', ') : String(c.value ?? '')} onChange={(e) => setCond(i, { value: e.target.value })} error={errors[`conditions[${i}].value`] ?? errors[`conditions[${i}].field`]} className="flex-1" placeholder={c.op === 'in' ? 'a, b, c' : c.op === 'cidr' ? '10.0.0.0/8' : 'value'} />
                <Button type="button" variant="ghost" aria-label="Remove condition" onClick={() => up('conditions', f.conditions.filter((_, n) => n !== i))}><Trash2 className="size-4" /></Button>
              </div>
            ))}
            {!readOnly && <Button type="button" variant="secondary" onClick={() => up('conditions', [...f.conditions, { field: 'username', op: 'eq', value: '' }])}><Plus aria-hidden className="size-4" /> Add condition</Button>}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.enabled} onChange={(e) => up('enabled', e.target.checked)} className="size-4" /> Enabled</label>
        </fieldset>

        {!readOnly && (
          <section className="space-y-2 rounded-md border border-border p-3">
            <h3 className="text-sm font-semibold">Test against sample events</h3>
            <p className="text-xs text-muted">Runs the form above against the samples. Nothing is saved and no alert is created.</p>
            <Textarea label="Sample events (JSON array)" rows={6} value={sample} onChange={(e) => setSample(e.target.value)} />
            <Button type="button" variant="secondary" loading={testing} onClick={() => void runTest()}>Run test</Button>
            {testErr && <p role="alert" className="text-sm text-danger">{testErr}</p>}
            {test && (
              <div role="status" className="space-y-1 text-sm">
                <p className={test.matched ? 'font-medium text-success' : 'font-medium text-muted'}>{test.matched ? 'The rule would fire.' : 'The rule would not fire.'} {test.matching_events} sample event(s) matched the conditions.</p>
                <p className="text-xs text-muted">{test.explanation}</p>
                <ul>{test.groups.map((g) => <li key={g.aggregation_value} className="font-mono text-xs">{g.aggregation_value}: count {g.count} — {g.fired ? 'fired' : 'below threshold'}</li>)}</ul>
                {test.invalid_events.map((x) => <p key={x.field} className="text-xs text-danger">{x.field}: {x.issue}</p>)}
              </div>
            )}
          </section>
        )}
        {!readOnly && <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={save.isPending}>{rule ? 'Save changes' : 'Create rule'}</Button></div>}
      </form>
    </Overlay>
  );
}
