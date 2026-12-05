import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, LogOut, Moon, Shield, Sun } from 'lucide-react';
import { navFor, NAV } from '../../nav';
import type { Me } from '../../lib/types';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';

export function AppShell({ me, onSignOut }: { me: Me; onSignOut: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [light, setLight] = useState(() => document.documentElement.classList.contains('light'));
  const { pathname } = useLocation();
  const items = navFor(me.permissions);
  const current = NAV.find((n) => (n.path === '/' ? pathname === '/' : pathname.startsWith(n.path)));

  const toggleTheme = () => {
    const next = !light;
    document.documentElement.classList.toggle('light', next);
    document.documentElement.classList.toggle('dark', !next);
    setLight(next);
  };

  return (
    <div className="flex h-full">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50">
        Skip to content
      </a>
      <aside
        className={cn(
          'flex shrink-0 flex-col border-r border-border bg-surface transition-[width]',
          collapsed ? 'w-14' : 'w-60',
        )}
      >
        <div className="flex h-14 items-center gap-2 border-b border-border px-4">
          <Shield aria-hidden className="size-5 shrink-0 text-primary" />
          {!collapsed && <span className="font-semibold tracking-tight">CyberShield</span>}
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-0.5">
            {items.map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <NavLink
                  to={path}
                  end={path === '/'}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex h-9 items-center gap-3 rounded-md px-2.5 text-sm',
                      isActive ? 'bg-elevated text-text' : 'text-muted hover:bg-elevated hover:text-text',
                    )
                  }
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  <span className={cn(collapsed && 'sr-only')}>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-10 items-center justify-center border-t border-border text-muted hover:text-text"
        >
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-6">
          <h1 className="truncate text-base font-semibold">{current?.label ?? 'CyberShield'}</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={toggleTheme} aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}>
              {light ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </Button>
            <div className="hidden text-right text-xs leading-tight sm:block">
              <div className="text-text">{me.display_name}</div>
              <div className="capitalize text-muted">{me.role}</div>
            </div>
            <Button variant="ghost" onClick={onSignOut} aria-label="Sign out">
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>
        <main id="main" className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
