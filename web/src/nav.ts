import { Activity, Bell, Bot, Database, FileSearch, FolderKanban, LayoutDashboard, ScrollText, Settings, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import type { Permission } from './lib/types';

export interface NavItem { path: string; label: string; icon: LucideIcon; perm: Permission }

// Order follows PRD §6.2. `perm` only hides links; the API enforces the same permission.
export const NAV: NavItem[] = [
  { path: '/', label: 'Overview', icon: LayoutDashboard, perm: 'security:view' },
  { path: '/events', label: 'Event Explorer', icon: FileSearch, perm: 'security:view' },
  { path: '/alerts', label: 'Alerts', icon: Bell, perm: 'security:view' },
  { path: '/incidents', label: 'Incidents', icon: FolderKanban, perm: 'security:view' },
  { path: '/rules', label: 'Detection Rules', icon: SlidersHorizontal, perm: 'rules:view' },
  { path: '/data-sources', label: 'Data Sources', icon: Database, perm: 'sources:manage' },
  { path: '/copilot', label: 'AI Copilot', icon: Bot, perm: 'ai:use' },
  { path: '/audit', label: 'Audit Logs', icon: ScrollText, perm: 'audit:view' },
  { path: '/system', label: 'System Health', icon: Activity, perm: 'system:view' },
  { path: '/settings', label: 'Settings', icon: Settings, perm: 'settings:manage' },
];

export function navFor(perms: Permission[]): NavItem[] {
  return NAV.filter((n) => perms.includes(n.perm));
}
