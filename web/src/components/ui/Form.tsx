import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const base =
  'w-full rounded-md border border-border bg-bg px-3 text-sm text-text placeholder:text-muted disabled:opacity-50 aria-[invalid=true]:border-danger';

interface FieldProps { label: string; error?: string; hint?: string; className?: string; hideLabel?: boolean }

function Wrap({ id, label, error, hint, className, hideLabel, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={cn('mb-1 block text-xs font-medium text-muted', hideLabel && 'sr-only')}>{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

export function Input({ label, error, hint, className, hideLabel, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} className={className} hideLabel={hideLabel}>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cn(base, 'h-9')} {...rest} />
    </Wrap>
  );
}

export function Select({ label, error, hint, className, hideLabel, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} className={className} hideLabel={hideLabel}>
      <select id={id} aria-invalid={!!error} className={cn(base, 'h-9')} {...rest}>{children}</select>
    </Wrap>
  );
}

export function Textarea({ label, error, hint, className, hideLabel, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} className={className} hideLabel={hideLabel}>
      <textarea id={id} aria-invalid={!!error} className={cn(base, 'py-2 font-mono')} {...rest} />
    </Wrap>
  );
}
