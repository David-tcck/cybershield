import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Lock } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../lib/cn';

// Standard UX states every screen must implement (PRD §6.4).

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded bg-elevated', className)} />;
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-2 p-6">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

function Frame({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border p-10 text-center">
      <div className="text-muted">{icon}</div>
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <Frame icon={<Inbox className="size-8" aria-hidden />} title={title}>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action}
    </Frame>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  requestId,
  onRetry,
}: {
  title?: string;
  message: string;
  requestId?: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert">
      <Frame icon={<AlertCircle className="size-8 text-danger" aria-hidden />} title={title}>
        <p className="max-w-md text-sm text-muted">{message}</p>
        {requestId && <p className="font-mono text-xs text-muted">Request ID: {requestId}</p>}
        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        )}
      </Frame>
    </div>
  );
}

export function PermissionDenied() {
  return (
    <Frame icon={<Lock className="size-8" aria-hidden />} title="You don't have access to this page">
      <p className="max-w-md text-sm text-muted">Ask a Security Admin if you need this permission.</p>
    </Frame>
  );
}
