import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { useToast } from '../components/ui/Toast';

/** URL-backed filters: shareable, survive reloads and errors (Journey C). Changing a filter resets the page. */
export function useFilters() {
  const [sp, setSp] = useSearchParams();
  const set = useCallback((patch: Record<string, string | number | undefined>, keepPage = false) => {
    setSp((prev) => {
      const next = new URLSearchParams(prev);
      if (!keepPage) next.delete('page');
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined || v === '') next.delete(k);
        else next.set(k, String(v));
      }
      return next;
    }, { replace: true });
  }, [setSp]);
  return [sp, set] as const;
}

/** Mutation with success toast, error toast and cache invalidation. */
export function useAction<TBody = unknown, TRes = unknown>(opts: {
  method: string; path: string | ((b: TBody) => string); success?: string; invalidate?: string[]; onDone?: (res: TRes) => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation<TRes, unknown, TBody>({
    mutationFn: (body) => api<TRes>(typeof opts.path === 'function' ? opts.path(body) : opts.path,
      { method: opts.method, body: opts.method === 'DELETE' ? undefined : (body ?? undefined) }),
    onSuccess: (res) => {
      for (const k of opts.invalidate ?? []) void qc.invalidateQueries({ queryKey: [k] });
      if (opts.success) toast.success(opts.success);
      opts.onDone?.(res);
    },
    onError: (e) => toast.error(e),
  });
}
