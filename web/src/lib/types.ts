// Mirrors packages/api-contracts/openapi.yaml. Generate from OpenAPI later
// (e.g. openapi-typescript) once the API stabilizes.

export type Role = 'admin' | 'analyst' | 'viewer';
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type AlertStatus = 'new' | 'in_progress' | 'resolved' | 'false_positive';
export type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved' | 'closed';

export interface Me {
  id: string;
  email: string;
  display_name: string;
  role: Role;
  csrf_token: string;
}

export const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];
