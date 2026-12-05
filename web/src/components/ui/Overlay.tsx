import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../lib/cn';

interface OverlayProps { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; side?: boolean; wide?: boolean }

/** Accessible modal / side drawer: role=dialog, Escape to close, focus moved in and restored. */
export function Overlay({ title, onClose, children, footer, side, wide }: OverlayProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className={cn('fixed inset-0 z-40 flex bg-black/60', side ? 'justify-end' : 'items-center justify-center p-4')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}
        className={cn('flex max-h-full flex-col border-border bg-surface shadow-2xl outline-none',
          side ? 'h-full w-full max-w-xl border-l' : cn('w-full rounded-xl border', wide ? 'max-w-3xl' : 'max-w-lg'))}>
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <h2 id={id} className="truncate text-base font-semibold">{title}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close"><X className="size-4" /></Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Confirm({ title, message, confirmLabel = 'Confirm', danger, loading, onConfirm, onClose }:
  { title: string; message: ReactNode; confirmLabel?: string; danger?: boolean; loading?: boolean; onConfirm: () => void; onClose: () => void }) {
  return (
    <Overlay title={title} onClose={onClose} footer={<>
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
    </>}>
      <div className="text-sm text-muted">{message}</div>
    </Overlay>
  );
}
