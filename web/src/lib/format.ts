export const TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local date-time, e.g. 2026-12-05 14:03:22. The timezone is shown once per screen via TIMEZONE. */
export function fmtTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function fmtNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function humanize(s: string): string {
  const t = s.replace(/[_.]/g, ' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export type RangePreset = '15m' | '1h' | '24h' | '7d' | 'custom';
export const PRESETS: { value: RangePreset; label: string; ms: number }[] = [
  { value: '15m', label: 'Last 15 minutes', ms: 15 * 60_000 },
  { value: '1h', label: 'Last 1 hour', ms: 3_600_000 },
  { value: '24h', label: 'Last 24 hours', ms: 86_400_000 },
  { value: '7d', label: 'Last 7 days', ms: 7 * 86_400_000 },
  { value: 'custom', label: 'Custom', ms: 0 },
];

export interface TimeRange { preset: RangePreset; from?: string; to?: string }

/** Resolve a range to absolute ISO bounds at call time. */
export function resolveRange(r: TimeRange, now = new Date()): { from?: string; to?: string } {
  if (r.preset === 'custom') return { from: r.from || undefined, to: r.to || undefined };
  const p = PRESETS.find((x) => x.value === r.preset);
  if (!p) return {};
  return { from: new Date(now.getTime() - p.ms).toISOString(), to: now.toISOString() };
}

export function qs(params: Record<string, string | number | undefined | null>): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.set(k, String(v));
  const s = u.toString();
  return s ? `?${s}` : '';
}
