import { useLocation } from 'react-router-dom';
import { NAV } from '../nav';
import { EmptyState } from '../components/ui/States';

/** Honest placeholder for screens not built yet: names the backlog epic that delivers it. */
export function Placeholder() {
  const { pathname } = useLocation();
  const item = NAV.find((n) => (n.path === '/' ? pathname === '/' : pathname.startsWith(n.path)));
  return (
    <EmptyState
      title={`${item?.label ?? 'This screen'} is not built yet`}
      description={`Planned in backlog epic ${item?.epic ?? '—'} (docs/backlog.md). No mock data is shown here on purpose.`}
    />
  );
}

export function NotFound() {
  return <EmptyState title="Page not found" description="Check the address or use the navigation." />;
}
