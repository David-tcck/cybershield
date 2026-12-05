import { createContext, useContext } from 'react';
import type { Me, Permission } from './types';

export const SessionContext = createContext<Me | null>(null);

export function useMe(): Me {
  const me = useContext(SessionContext);
  if (!me) throw new Error('useMe outside session');
  return me;
}

/** UI hint only — every permission is enforced again by the API. */
export function useCan(): (p: Permission) => boolean {
  const me = useMe();
  return (p) => me.permissions.includes(p);
}
