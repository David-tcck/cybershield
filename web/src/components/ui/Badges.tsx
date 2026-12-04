import { AlertOctagon, AlertTriangle, Info, ShieldAlert, CircleDot } from 'lucide-react';
import type { AlertStatus, IncidentStatus, Severity } from '../../lib/types';
import { cn } from '../../lib/cn';

const sevStyle: Record<Severity, { label: string; cls: string; Icon: typeof Info }> = {
  critical: { label: 'Critical', cls: 'text-sev-critical border-sev-critical/40 bg-sev-critical/10', Icon: AlertOctagon },
  high: { label: 'High', cls: 'text-sev-high border-sev-high/40 bg-sev-high/10', Icon: ShieldAlert },
  medium: { label: 'Medium', cls: 'text-sev-medium border-sev-medium/40 bg-sev-medium/10', Icon: AlertTriangle },
  low: { label: 'Low', cls: 'text-sev-low border-sev-low/40 bg-sev-low/10', Icon: CircleDot },
  info: { label: 'Info', cls: 'text-sev-info border-sev-info/40 bg-sev-info/10', Icon: Info },
};

/** Severity is always conveyed by icon + text, never color alone (PRD §6.5). */
export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const s = sevStyle[severity];
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-xs font-medium', s.cls, className)}
    >
      <s.Icon aria-hidden className="size-3.5" />
      {s.label}
    </span>
  );
}

const statusLabel: Record<AlertStatus | IncidentStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  resolved: 'Resolved',
  false_positive: 'False positive',
  open: 'Open',
  investigating: 'Investigating',
  contained: 'Contained',
  closed: 'Closed',
};

export function StatusBadge({ status }: { status: AlertStatus | IncidentStatus }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-elevated px-2 py-0.5 text-xs text-text">
      {statusLabel[status]}
    </span>
  );
}
