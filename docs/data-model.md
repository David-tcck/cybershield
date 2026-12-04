# Data Model

PostgreSQL holds authoritative business data. Events live in OpenSearch
(see `assumptions.md` A5).

## ERD

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ data_sources : created
  users ||--o{ alerts : assigned
  users ||--o{ incidents : owns
  users ||--o{ notes : writes
  users ||--o{ audit_logs : acts
  users ||--o{ ai_conversations : starts
  detection_rules ||--o{ detection_rule_versions : versions
  detection_rules ||--o{ alerts : produces
  incidents ||--o{ incident_alerts : links
  alerts ||--o{ incident_alerts : linked
  ai_conversations ||--o{ ai_messages : contains
  knowledge_docs ||--o{ knowledge_chunks : split

  users {
    uuid id PK
    citext email UK
    text display_name
    text password_hash
    text role "admin|analyst|viewer"
    bool is_active
    timestamptz created_at
    timestamptz updated_at
  }
  sessions {
    text id PK "sha256 of token"
    uuid user_id FK
    text csrf_token
    timestamptz expires_at
    timestamptz created_at
  }
  data_sources {
    uuid id PK
    text name
    text type
    text description
    text token_hash
    text token_prefix "first 8 chars, for display"
    text status "active|revoked"
    timestamptz last_event_at
    uuid created_by FK
    timestamptz created_at
    timestamptz updated_at
  }
  detection_rules {
    uuid id PK
    text name UK
    text description
    text rule_type "threshold|distinct_count"
    text event_type
    jsonb conditions
    text aggregation_key
    int window_seconds
    int threshold
    text distinct_field "distinct_count only"
    text severity
    int cooldown_seconds
    bool enabled
    int version
    uuid created_by FK
    uuid updated_by FK
    timestamptz created_at
    timestamptz updated_at
  }
  detection_rule_versions {
    uuid rule_id FK
    int version
    jsonb definition
    uuid changed_by FK
    timestamptz changed_at
  }
  alerts {
    uuid id PK
    text fingerprint UK
    uuid rule_id FK
    int rule_version
    text title
    text description
    text severity
    text status "new|in_progress|resolved|false_positive"
    timestamptz first_seen
    timestamptz last_seen
    int occurrence_count
    uuid assignee_id FK
    jsonb source_entities
    jsonb matched_values
    text[] evidence_event_ids
    timestamptz created_at
    timestamptz updated_at
  }
  incidents {
    uuid id PK
    text title
    text description
    text severity
    text status "open|investigating|contained|resolved|closed"
    uuid owner_id FK
    uuid created_by FK
    timestamptz created_at
    timestamptz updated_at
    timestamptz resolved_at
  }
  incident_alerts {
    uuid incident_id PK
    uuid alert_id PK
    uuid linked_by FK
    timestamptz linked_at
  }
  notes {
    uuid id PK
    text parent_type "alert|incident"
    uuid parent_id
    uuid author_id FK
    text body
    timestamptz created_at
  }
  audit_logs {
    bigint id PK
    uuid actor_id FK
    text action
    text target_type
    text target_id
    jsonb before_summary
    jsonb after_summary
    timestamptz created_at
  }
  ai_conversations {
    uuid id PK
    uuid user_id FK
    text context_type
    text context_id
    text title
    timestamptz created_at
    timestamptz updated_at
  }
  ai_messages {
    uuid id PK
    uuid conversation_id FK
    text role
    text content
    jsonb evidence_refs
    jsonb model_metadata
    timestamptz created_at
  }
  knowledge_docs {
    uuid id PK
    text title
    text source
    text license
    text version
    timestamptz created_at
  }
  knowledge_chunks {
    uuid id PK
    uuid doc_id FK
    int ordinal
    text content
    vector embedding
  }
```

## Indexes (initial)
- `alerts (status, severity, last_seen DESC)` — Alerts list default view
- `alerts (rule_id, last_seen DESC)`
- `alerts (assignee_id) WHERE status IN ('new','in_progress')`
- `incident_alerts (alert_id)`
- `notes (parent_type, parent_id, created_at)`
- `audit_logs (created_at DESC)`, `audit_logs (actor_id, created_at DESC)`, `audit_logs (target_type, target_id)`
- `knowledge_chunks USING hnsw (embedding vector_cosine_ops)`

## Append-only audit (FR-AUD-003)
The application DB role gets `INSERT, SELECT` on `audit_logs` only; a trigger
rejects `UPDATE`/`DELETE`.

## Status transitions

Alert: `new → in_progress → resolved | false_positive`; `resolved|false_positive → in_progress` (reopen).
Incident: `open → investigating → contained → resolved → closed`; any non-closed → `resolved`; `resolved → investigating` (reopen). `contained` is a workflow label only (FR-INC-007).

## OpenSearch index
Index pattern `security-events-YYYY.MM.DD` with an index template; document
`_id = event_id` (idempotent re-index). Keyword fields: `event_type, severity,
src_ip (ip), dst_ip (ip), username, action, protocol, source_id`; `message`
as `text`; `raw_payload` stored, **not indexed** (`enabled: false`).
