import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../lib/cn';
import type { PageInfo } from '../../lib/types';
import { fmtNumber } from '../../lib/format';

export interface Column<T> { header: string; cell: (row: T) => ReactNode; className?: string }

export function Table<T>({ columns, rows, rowKey, onRowClick, caption }:
  { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string | number; onRowClick?: (r: T) => void; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-elevated text-xs uppercase tracking-wide text-muted">
          <tr>{columns.map((c) => <th key={c.header} scope="col" className={cn('whitespace-nowrap px-3 py-2 font-medium', c.className)}>{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={rowKey(r)} tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              onKeyDown={onRowClick ? (e) => { if (e.key === 'Enter') onRowClick(r); } : undefined}
              className={cn('bg-surface', onRowClick && 'cursor-pointer hover:bg-elevated focus-visible:bg-elevated')}>
              {columns.map((c) => <td key={c.header} className={cn('px-3 py-2 align-middle', c.className)}>{c.cell(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, onPage }: { page?: PageInfo; onPage: (p: number) => void }) {
  if (!page) return null;
  const last = Math.max(1, Math.ceil(page.total / page.page_size));
  const from = page.total === 0 ? 0 : (page.page - 1) * page.page_size + 1;
  const to = Math.min(page.total, page.page * page.page_size);
  return (
    <nav aria-label="Pagination" className="mt-3 flex items-center justify-between text-sm text-muted">
      <span>{fmtNumber(from)}–{fmtNumber(to)} of {fmtNumber(page.total)}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" disabled={page.page <= 1} onClick={() => onPage(page.page - 1)} aria-label="Previous page"><ChevronLeft className="size-4" /></Button>
        <span>Page {page.page} of {last}</span>
        <Button variant="secondary" disabled={page.page >= last} onClick={() => onPage(page.page + 1)} aria-label="Next page"><ChevronRight className="size-4" /></Button>
      </div>
    </nav>
  );
}

export function Card({ title, actions, children, className }: { title?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-lg border border-border bg-surface', className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function KV({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-1.5 text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted">{k}</dt>
          <dd className="min-w-0 break-words">{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
