import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { ApiError } from '../lib/api';
import { ErrorState, LoadingState, PermissionDenied } from './ui/States';
import { Input, Select } from './ui/Form';
import { PRESETS, TIMEZONE, type RangePreset, type TimeRange } from '../lib/format';

/** Renders the standard loading / error (with retry) / permission states around a query. */
export function Q<T>({ query, children }: { query: UseQueryResult<T>; children: (data: T) => ReactNode }) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) {
    const e = query.error;
    if (e instanceof ApiError && e.isForbidden) return <PermissionDenied />;
    return <ErrorState message={e instanceof ApiError ? e.message : 'Unexpected error.'} requestId={e instanceof ApiError ? e.requestId : undefined} onRetry={() => void query.refetch()} />;
  }
  return <>{children(query.data)}</>;
}

const toLocalInput = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : undefined);

export function TimeRangePicker({ value, onChange }: { value: TimeRange; onChange: (r: TimeRange) => void }) {
  return (
    <div className="flex flex-wrap items-end gap-2">
      <Select label={`Time range (${TIMEZONE})`} value={value.preset} onChange={(e) => onChange({ ...value, preset: e.target.value as RangePreset })} className="w-48">
        {PRESETS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
      </Select>
      {value.preset === 'custom' && (
        <>
          <Input label="From" type="datetime-local" value={toLocalInput(value.from)} onChange={(e) => onChange({ ...value, from: fromLocalInput(e.target.value) })} />
          <Input label="To" type="datetime-local" value={toLocalInput(value.to)} onChange={(e) => onChange({ ...value, to: fromLocalInput(e.target.value) })} />
        </>
      )}
    </div>
  );
}

export function rangeFromParams(sp: URLSearchParams, fallback: RangePreset): TimeRange {
  const preset = (sp.get('range') as RangePreset) || (sp.get('from') || sp.get('to') ? 'custom' : fallback);
  return { preset, from: sp.get('from') ?? undefined, to: sp.get('to') ?? undefined };
}

export function rangeToParams(r: TimeRange): Record<string, string | undefined> {
  return r.preset === 'custom' ? { range: 'custom', from: r.from, to: r.to } : { range: r.preset, from: undefined, to: undefined };
}

/** Raw log text is always rendered as text inside <pre>; never as HTML. */
export function CodeBlock({ text, label }: { text: string; label: string }) {
  return (
    <pre aria-label={label} tabIndex={0} className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-md border border-border bg-bg p-3 font-mono text-xs">{text}</pre>
  );
}

export function prettyJSON(raw: string): string {
  try { return JSON.stringify(JSON.parse(raw), null, 2); } catch { return raw; }
}
