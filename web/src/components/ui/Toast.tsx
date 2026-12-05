import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { ApiError } from '../../lib/api';

type Toast = { id: number; kind: 'success' | 'error'; text: string };
const Ctx = createContext<{ success: (t: string) => void; error: (e: unknown) => void }>({ success: () => {}, error: () => {} });

export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    const d = e.details.map((x) => `${x.field}: ${x.issue}`).join('; ');
    return d ? `${e.message} ${d}` : e.message;
  }
  return 'Something went wrong. Try again.';
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 8000 : 4000);
  }, []);
  const success = useCallback((t: string) => push('success', t), [push]);
  const error = useCallback((e: unknown) => push('error', errorText(e)), [push]);
  return (
    <Ctx.Provider value={{ success, error }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'} className="pointer-events-auto flex items-start gap-2 rounded-md border border-border bg-elevated p-3 text-sm shadow-lg">
            {t.kind === 'success' ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> : <XCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
