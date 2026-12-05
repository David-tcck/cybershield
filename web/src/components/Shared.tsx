import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAction } from '../lib/hooks';
import { fmtTime, humanize } from '../lib/format';
import { SEVERITIES, type AuditLog, type Incident, type Note, type Page, type Severity, type UserRef } from '../lib/types';
import { Button } from './ui/Button';
import { Input, Select, Textarea } from './ui/Form';
import { Overlay } from './ui/Overlay';

export function useAssignable() {
  return useQuery({ queryKey: ['assignable'], staleTime: 60_000, queryFn: () => api<Page<UserRef>>('/api/v1/users/assignable') });
}

export function CreateIncident({ alertIds = [], defaults, onClose }: { alertIds?: string[]; defaults?: { title?: string; description?: string; severity?: Severity }; onClose: () => void }) {
  const nav = useNavigate();
  const [title, setTitle] = useState(defaults?.title ?? '');
  const [description, setDescription] = useState(defaults?.description ?? '');
  const [severity, setSeverity] = useState<Severity>(defaults?.severity ?? 'medium');
  const [err, setErr] = useState('');
  const create = useAction<unknown, Incident>({ method: 'POST', path: '/api/v1/incidents', success: 'Incident created', invalidate: ['incidents', 'alert', 'dashboard'], onDone: (i) => nav(`/incidents/${i.id}`) });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setErr('Enter a title.');
    create.mutate({ title, description, severity, alert_ids: alertIds });
  };
  return (
    <Overlay title="Create incident" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <Input label="Title" value={title} onChange={(e) => { setTitle(e.target.value); setErr(''); }} error={err} maxLength={200} autoFocus />
        <Select label="Severity" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>
          {SEVERITIES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </Select>
        <Textarea label="Description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="[&_textarea]:font-sans" />
        {alertIds.length > 0 && <p className="text-xs text-muted">{alertIds.length} alert(s) will be linked.</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={create.isPending}>Create incident</Button></div>
      </form>
    </Overlay>
  );
}

export function Notes({ notes, canAdd, draft, setDraft, onAdd, saving }: { notes: Note[]; canAdd: boolean; draft: string; setDraft: (s: string) => void; onAdd: () => void; saving: boolean }) {
  return (
    <div className="space-y-3">
      {notes.length === 0 && <p className="text-sm text-muted">No notes yet.</p>}
      <ul className="space-y-2">
        {notes.map((n) => (
          <li key={n.id} className="rounded-md border border-border bg-bg p-3">
            <p className="mb-1 text-xs text-muted">{n.author?.display_name ?? 'Unknown'} · {fmtTime(n.created_at)}</p>
            <p className="whitespace-pre-wrap break-words text-sm">{n.body}</p>
          </li>
        ))}
      </ul>
      {canAdd && (
        <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) onAdd(); }} className="space-y-2">
          <Textarea label="Add a note" rows={3} maxLength={10000} value={draft} onChange={(e) => setDraft(e.target.value)} className="[&_textarea]:font-sans" />
          <Button type="submit" loading={saving} disabled={!draft.trim()}>Add note</Button>
        </form>
      )}
    </div>
  );
}

const summarize = (o: Record<string, unknown> | null) => (o ? Object.entries(o).map(([k, v]) => `${k}=${v === '' || v === null ? '∅' : String(v)}`).join(', ') : '');

export function History({ items }: { items: AuditLog[] }) {
  if (items.length === 0) return <p className="text-sm text-muted">No changes recorded.</p>;
  return (
    <ol className="space-y-1.5 text-sm">
      {items.map((h) => (
        <li key={h.id} className="flex flex-wrap gap-x-2">
          <span className="font-mono text-xs text-muted">{fmtTime(h.created_at)}</span>
          <span>{h.actor?.display_name ?? 'System'}</span>
          <span className="font-mono text-xs">{h.action}</span>
          <span className="text-muted">{[summarize(h.before_summary), summarize(h.after_summary)].filter(Boolean).join(' → ')}</span>
        </li>
      ))}
    </ol>
  );
}
