// Mirrors packages/api-contracts/openapi.yaml.
export type Role = 'admin' | 'analyst' | 'viewer';
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type AlertStatus = 'new' | 'in_progress' | 'resolved' | 'false_positive';
export type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved' | 'closed';
export type Permission =
  | 'security:view' | 'rules:view' | 'alerts:edit' | 'incidents:edit' | 'ai:use' | 'rules:manage'
  | 'sources:manage' | 'users:manage' | 'audit:view' | 'system:view' | 'settings:manage';

export const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];
export const ALERT_STATUSES: AlertStatus[] = ['new', 'in_progress', 'resolved', 'false_positive'];
export const INCIDENT_STATUSES: IncidentStatus[] = ['open', 'investigating', 'contained', 'resolved', 'closed'];

// Allowed transitions — must match backend/internal/domain/domain.go (the server is authoritative).
export const ALERT_TRANSITIONS: Record<AlertStatus, AlertStatus[]> = {
  new: ['in_progress', 'resolved', 'false_positive'],
  in_progress: ['resolved', 'false_positive'],
  resolved: ['in_progress'],
  false_positive: ['in_progress'],
};
export const INCIDENT_TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  open: ['investigating', 'resolved'],
  investigating: ['contained', 'resolved'],
  contained: ['investigating', 'resolved'],
  resolved: ['investigating', 'closed'],
  closed: [],
};

export interface Me { id: string; email: string; display_name: string; role: Role; csrf_token: string; permissions: Permission[] }
export interface UserRef { id: string; display_name: string }
export interface User { id: string; email: string; display_name: string; role: Role; is_active: boolean; created_at: string }
export interface PageInfo { page: number; page_size: number; total: number }
export interface Page<T> { items: T[]; page?: PageInfo }

export interface SecurityEvent {
  event_id: string; source_id: string; source_type?: string; schema_version: number; event_type: string;
  occurred_at: string; received_at: string; severity: Severity; src_ip?: string; src_port?: number; dst_ip?: string;
  dst_port?: number; username?: string; action?: string; protocol?: string; message?: string;
  attributes?: Record<string, unknown>; raw_payload: string;
}
export interface Alert {
  id: string; fingerprint: string; rule_id: string; rule_name: string; rule_version: number; title: string; description: string;
  severity: Severity; status: AlertStatus; first_seen: string; last_seen: string; occurrence_count: number;
  assignee: UserRef | null; source_entities: Record<string, unknown>;
}
export interface Note { id: string; author: UserRef | null; body: string; created_at: string }
export interface AuditLog {
  id: number; actor: UserRef | null; action: string; target_type: string; target_id: string;
  before_summary: Record<string, unknown> | null; after_summary: Record<string, unknown> | null; created_at: string;
}
export interface Incident {
  id: string; title: string; description: string; severity: Severity; status: IncidentStatus; owner: UserRef | null;
  linked_alert_count: number; created_at: string; updated_at: string; resolved_at: string | null;
}
export interface AlertDetail extends Alert {
  matched_values: Record<string, unknown>; rule_explanation: string; evidence_event_ids: string[];
  evidence_events: SecurityEvent[]; notes: Note[]; incidents: Incident[]; history: AuditLog[];
}
export interface TimelineItem { ts: string; kind: 'event' | 'alert' | 'note' | 'status_change' | 'link'; ref_id: string; summary: string }
export interface IncidentDetail extends Incident { alerts: Alert[]; notes: Note[]; timeline: TimelineItem[]; history: AuditLog[] }

export interface Condition { field: string; op: 'eq' | 'neq' | 'in' | 'contains' | 'cidr'; value: unknown }
export interface RuleInput {
  name: string; description: string; rule_type: 'threshold' | 'distinct_count'; event_type: string; conditions: Condition[];
  aggregation_key: string; distinct_field?: string; window_seconds: number; threshold: number; severity: Severity;
  cooldown_seconds: number; enabled: boolean;
}
export interface Rule extends RuleInput { id: string; version: number; explanation: string; alert_count: number; last_triggered_at: string | null; updated_at: string }
export interface RuleTestResult {
  matched: boolean; matching_events: number; explanation: string;
  groups: { aggregation_value: string; count: number; fired: boolean; evidence_event_ids: string[] }[];
  invalid_events: { field: string; issue: string }[];
}
export interface DataSource {
  id: string; name: string; type: string; description: string; status: 'active' | 'revoked'; token_prefix: string;
  last_event_at: string | null; events_received: number; error_count: number; token?: string;
}
export interface EvidenceRef { type: 'event' | 'alert' | 'incident' | 'knowledge'; id: string; label?: string }
export interface AIAnswer {
  conversation_id?: string; summary: string; confirmed_evidence: string[]; possible_interpretation: string[];
  recommended_steps: string[]; uncertainty: string[]; evidence_refs: EvidenceRef[]; notice: string;
  model: { provider: string; name: string; input_tokens: number; output_tokens: number }; report_markdown?: string;
}
export interface TermCount { term: string; count: number }
export interface SystemHealth {
  status: string; mode: string; uptime_seconds: number; services: { name: string; status: string }[];
  bus: { published: Record<string, number>; dlq: number; groups: { topic: string; group: string; lag: number; processed: number; failed: number }[] };
  counters: Record<string, number>; ai: { enabled: boolean; provider: string }; generated_at: string;
}
export interface Settings { ai: { enabled: boolean; viewer_enabled: boolean; provider: string; model: string; api_key_configured: boolean } }
