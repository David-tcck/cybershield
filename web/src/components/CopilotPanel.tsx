import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Copy, Trash2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import type { AIAnswer, EvidenceRef } from '../lib/types';
import { Button } from './ui/Button';
import { Textarea } from './ui/Form';
import { useToast } from './ui/Toast';

export type CopilotContext = { type: 'alert' | 'incident' | 'event' | 'none'; id: string };

function refHref(r: EvidenceRef): string | null {
  if (r.type === 'alert') return `/alerts/${r.id}`;
  if (r.type === 'incident') return `/incidents/${r.id}`;
  if (r.type === 'event') return `/events?q=${encodeURIComponent(r.id)}&range=7d`;
  return null;
}

export function answerToText(a: AIAnswer): string {
  const sec = (t: string, xs: string[]) => (xs.length ? `\n${t}:\n${xs.map((x) => `- ${x}`).join('\n')}\n` : '');
  return `[${a.notice}]\n\n${a.summary}\n${sec('Confirmed evidence', a.confirmed_evidence)}${sec('Possible interpretation (hypotheses)', a.possible_interpretation)}${sec('Recommended investigation steps', a.recommended_steps)}${sec('Missing information / uncertainty', a.uncertainty)}`;
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </section>
  );
}

export function AnswerView({ answer: a, onUseAsNote }: { answer: AIAnswer; onUseAsNote?: (text: string) => void }) {
  const toast = useToast();
  return (
    <article aria-label="AI answer" className="space-y-3 rounded-lg border border-border bg-bg p-4">
      <p className="flex items-center gap-2 rounded border border-warning/40 bg-warning/10 px-2 py-1 text-xs font-medium text-warning">
        <Bot aria-hidden className="size-4" /> {a.notice}
      </p>
      <p className="text-sm">{a.summary}</p>
      <Section title="Confirmed evidence (facts)" items={a.confirmed_evidence} />
      <Section title="Possible interpretation (hypotheses)" items={a.possible_interpretation} />
      <Section title="Recommended investigation steps" items={a.recommended_steps} />
      <Section title="Missing information / uncertainty" items={a.uncertainty} />
      {a.evidence_refs.length > 0 && (
        <section>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Evidence references</h4>
          <ul className="flex flex-wrap gap-1.5">
            {a.evidence_refs.map((r) => {
              const href = refHref(r);
              const text = `${r.type}: ${r.label || r.id}`;
              const cls = 'inline-block max-w-64 truncate rounded-full border border-border bg-elevated px-2 py-0.5 text-xs';
              return <li key={r.type + r.id}>{href ? <Link to={href} title={r.id} className={`${cls} text-primary hover:underline`}>{text}</Link> : <span title={r.id} className={cls}>{text}</span>}</li>;
            })}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
        <span className="text-xs text-muted">{a.model.provider} · {a.model.name}{a.model.input_tokens ? ` · ${a.model.input_tokens + a.model.output_tokens} tokens` : ''}</span>
        <span className="flex gap-1">
          <Button variant="ghost" onClick={() => navigator.clipboard?.writeText(a.report_markdown ?? answerToText(a)).then(() => toast.success('Copied'), () => toast.error(null))}><Copy aria-hidden className="size-4" /> Copy</Button>
          {onUseAsNote && <Button variant="secondary" onClick={() => onUseAsNote(answerToText(a))}>Use as note</Button>}
        </span>
      </div>
    </article>
  );
}

const SUGGESTED = ['What evidence should I inspect next?', 'Explain why this alert fired.', 'What benign causes should I rule out?'];

/** Copilot for one record. The server loads the context itself; the client only names the record. */
export function CopilotPanel({ context, onUseAsNote }: { context: CopilotContext; onUseAsNote?: (text: string) => void }) {
  const [answers, setAnswers] = useState<{ q: string; a: AIAnswer }[]>([]);
  const [conv, setConv] = useState<string | undefined>();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(label: string, call: () => Promise<AIAnswer>) {
    setBusy(true); setError(null);
    try {
      const a = await call();
      setConv(a.conversation_id ?? conv);
      setAnswers((xs) => [...xs, { q: label, a }]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'The AI request failed.');
    } finally { setBusy(false); }
  }
  const chat = (message: string) => run(message, () => api<AIAnswer>('/api/v1/ai/chat', { method: 'POST', body: { conversation_id: conv, context_type: context.type, context_id: context.id, message } }));
  const submit = (e: FormEvent) => { e.preventDefault(); const m = msg.trim(); if (m) { setMsg(''); void chat(m); } };
  const clear = () => { if (conv) void api(`/api/v1/ai/conversations/${conv}`, { method: 'DELETE' }).catch(() => {}); setAnswers([]); setConv(undefined); setError(null); };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {context.type === 'alert' && <Button variant="secondary" disabled={busy} onClick={() => run('Summarize this alert', () => api<AIAnswer>(`/api/v1/ai/alerts/${context.id}/summary`, { method: 'POST' }))}>Summarize</Button>}
        {context.type === 'incident' && <>
          <Button variant="secondary" disabled={busy} onClick={() => run('Summarize this incident', () => api<AIAnswer>(`/api/v1/ai/incidents/${context.id}/summary`, { method: 'POST' }))}>Summarize</Button>
          <Button variant="secondary" disabled={busy} onClick={() => run('Draft an incident report', () => api<AIAnswer>(`/api/v1/ai/incidents/${context.id}/report`, { method: 'POST' }))}>Draft report</Button>
        </>}
        {context.type !== 'none' && SUGGESTED.map((s) => <Button key={s} variant="ghost" disabled={busy} onClick={() => void chat(s)} className="border border-border">{s}</Button>)}
        {answers.length > 0 && <Button variant="ghost" onClick={clear} className="ml-auto"><Trash2 aria-hidden className="size-4" /> Clear conversation</Button>}
      </div>
      {answers.map((x, i) => (
        <div key={i} className="space-y-2">
          <p className="text-sm font-medium"><span className="text-muted">You:</span> {x.q}</p>
          <AnswerView answer={x.a} onUseAsNote={onUseAsNote} />
          {x.a.report_markdown && <pre aria-label="Report draft (Markdown)" tabIndex={0} className="max-h-80 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-bg p-3 font-mono text-xs">{x.a.report_markdown}</pre>}
        </div>
      ))}
      {busy && <p role="status" className="text-sm text-muted">Copilot is working…</p>}
      {error && <p role="alert" className="rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{error} Your question was not lost — you can try again.</p>}
      <form onSubmit={submit} className="flex items-end gap-2">
        <Textarea label="Ask the Copilot" rows={2} maxLength={4000} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Ask about the selected evidence…" className="flex-1 [&_textarea]:font-sans" />
        <Button type="submit" loading={busy} disabled={!msg.trim()}>Ask</Button>
      </form>
      <p className="text-xs text-muted">The Copilot only reads records you can access and cannot take any action on systems.</p>
    </div>
  );
}
