import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Alert, Incident, Page } from '../lib/types';
import { Card } from '../components/ui/Table';
import { Select } from '../components/ui/Form';
import { CopilotPanel, type CopilotContext } from '../components/CopilotPanel';

export function Copilot() {
  const [sp] = useSearchParams();
  const [ctx, setCtx] = useState<CopilotContext>({ type: (sp.get('type') as CopilotContext['type']) || 'none', id: sp.get('id') ?? '' });
  const alerts = useQuery({ queryKey: ['alerts', 'copilot'], queryFn: () => api<Page<Alert>>('/api/v1/alerts?page_size=50') });
  const incidents = useQuery({ queryKey: ['incidents', 'copilot'], queryFn: () => api<Page<Incident>>('/api/v1/incidents?page_size=50') });
  const list = ctx.type === 'alert' ? alerts.data?.items.map((a) => ({ id: a.id, label: a.title })) : ctx.type === 'incident' ? incidents.data?.items.map((i) => ({ id: i.id, label: i.title })) : [];
  return (
    <div className="space-y-4">
      <Card title="Context">
        <div className="flex flex-wrap items-end gap-3">
          <Select label="Record type" value={ctx.type} onChange={(e) => setCtx({ type: e.target.value as CopilotContext['type'], id: '' })} className="w-40">
            <option value="none">No record</option><option value="alert">Alert</option><option value="incident">Incident</option>
          </Select>
          {ctx.type !== 'none' && (
            <Select label={ctx.type === 'alert' ? 'Alert' : 'Incident'} value={ctx.id} onChange={(e) => setCtx({ ...ctx, id: e.target.value })} className="min-w-64 flex-1">
              <option value="">Select…</option>{list?.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </Select>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Answers are grounded in the selected record and the built-in playbooks. Without a record the Copilot has no evidence to cite.</p>
      </Card>
      <Card title="Conversation">
        {ctx.type !== 'none' && !ctx.id ? <p className="text-sm text-muted">Select a record to start.</p> : <CopilotPanel key={ctx.type + ctx.id} context={ctx} />}
      </Card>
    </div>
  );
}
