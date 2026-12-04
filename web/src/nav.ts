import {
  Activity,
  Bell,
  Bot,
  Database,
  FileSearch,
  FolderKanban,
  LayoutDashboard,
  ScrollText,
  Settings,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from './lib/types';

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  /** Roles allowed to see the item. The backend enforces the same rules; this only hides links. */
  roles: Role[];
  /** Backlog epic that delivers the screen. */
  epic: string;
}

const all: Role[] = ['admin', 'analyst', 'viewer'];

// Order follows PRD §6.2.
export const NAV: NavItem[] = [
  { path: '/', label: 'Overview', icon: LayoutDashboard, roles: all, epic: 'E6' },
  { path: '/events', label: 'Event Explorer', icon: FileSearch, roles: all, epic: 'E3' },
  { path: '/alerts', label: 'Alerts', icon: Bell, roles: all, epic: 'E5' },
  { path: '/incidents', label: 'Incidents', icon: FolderKanban, roles: all, epic: 'E5' },
  { path: '/rules', label: 'Detection Rules', icon: SlidersHorizontal, roles: all, epic: 'E4' },
  { path: '/data-sources', label: 'Data Sources', icon: Database, roles: ['admin'], epic: 'E2' },
  { path: '/copilot', label: 'AI Copilot', icon: Bot, roles: ['admin', 'analyst'], epic: 'E7' },
  { path: '/audit', label: 'Audit Logs', icon: ScrollText, roles: ['admin'], epic: 'E5' },
  { path: '/health', label: 'System Health', icon: Activity, roles: ['admin'], epic: 'E6' },
  { path: '/settings', label: 'Settings', icon: Settings, roles: ['admin'], epic: 'E1' },
];

export function navFor(role: Role): NavItem[] {
  return NAV.filter((n) => n.roles.includes(role));
}
