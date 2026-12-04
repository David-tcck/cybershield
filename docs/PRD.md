# CyberShield --- Real-time Security Monitoring & Threat Detection Platform

## Product Requirements Document (PRD) + System Blueprint

> **Document purpose:** This document is the single source of truth for
> an AI coding agent to design and build a complete portfolio-grade
> cybersecurity monitoring platform, including UI/UX, frontend, backend,
> event streaming, detection rules, AI assistant, infrastructure,
> testing, and documentation.
>
> **Project type:** Portfolio / educational reference implementation. Do
> not describe it as a real production deployment, a VCS product, or as
> having achieved any throughput/latency figures unless those results
> are actually measured and documented.
>
> **Product owner perspective:** Senior Business Analyst. Requirements
> are written as business outcomes, workflows, functional requirements,
> non-functional requirements, and acceptance criteria.

------------------------------------------------------------------------

# 1. Executive Summary

CyberShield is a web-based, near-real-time security monitoring and
threat detection platform. It collects security events from simulated or
connected data sources, processes them through an event pipeline,
detects suspicious activity using configurable rules, creates
incidents/alerts, and provides analysts with a dashboard to investigate
and manage security events.

The platform also includes an AI Security Copilot that helps analysts
summarize incidents, explain detection rules, query security knowledge,
and suggest investigation steps. AI output is advisory only; it must not
automatically execute remediation or be treated as confirmed evidence.

## 1.1 Business Problem

Security teams may receive large volumes of logs from applications,
servers, network devices, and security tools. Without centralized
collection, normalization, correlation, and prioritization, analysts
can: - Miss suspicious activity among high-volume events. - Spend too
much time searching across disconnected logs. - Have limited visibility
into current threats and incident status. - Struggle to understand why
an alert was triggered. - Repeat manual investigation steps and
documentation.

## 1.2 Product Goals

1.  Provide one centralized view of security activity.
2.  Ingest and process security events through a scalable event-driven
    architecture.
3.  Detect suspicious behavior with transparent, explainable rules.
4.  Convert detections into actionable alerts and incidents.
5.  Support investigation through filtering, search, event timelines,
    and related entities.
6.  Use AI to assist---not replace---analyst judgment.
7.  Demonstrate sound engineering practices: clean architecture,
    observability, testing, security, and deployment automation.

## 1.3 Success Measures

These are target measures for the project, not achieved results. Measure
them using reproducible load tests.

  -----------------------------------------------------------------------
  Measure                             Initial target / definition
  ----------------------------------- -----------------------------------
  Event processing                    Establish baseline, then test at
                                      1K, 10K, and higher events/second
                                      in controlled environments

  Detection delay                     Measure event-ingestion-to-alert
                                      time at p50/p95/p99

  API latency                         Measure p50/p95/p99 for dashboard
                                      and search endpoints

  Reliability                         Track failed events, retries,
                                      dead-letter events, and consumer
                                      lag

  Detection quality                   Evaluate rule precision/recall
                                      against labeled synthetic scenarios

  Analyst usability                   Complete key workflows without
                                      needing database access

  AI safety                           AI responses cite available
                                      evidence and clearly disclose
                                      uncertainty
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 2. Scope

## 2.1 In Scope --- MVP

-   Authentication and role-based access control.
-   Security dashboard and system health overview.
-   Security event ingestion API.
-   Synthetic event generator for demo/testing.
-   Event normalization and enrichment.
-   Kafka-based event pipeline.
-   Detection engine with configurable rule definitions.
-   Detection scenarios: brute-force login, port scan, suspicious
    traffic spike, repeated denied access.
-   Alert list, alert detail, status management, assignment, severity,
    and notes.
-   Incident creation and alert-to-incident linking.
-   Event search and filtering.
-   AI Security Copilot with incident summary and investigation
    suggestions.
-   Audit trail for important user actions.
-   Docker Compose local development environment.
-   Automated tests, seed data, API docs, and setup instructions.

## 2.2 In Scope --- Later Iterations

-   Multi-tenant organization management.
-   Advanced correlation across multiple event types.
-   Rule versioning and rule testing UI.
-   Scheduled reports and exports.
-   Threat intelligence integration.
-   Advanced anomaly detection / ML scoring.
-   Kubernetes deployment and autoscaling.
-   SSO, external identity providers, and enterprise integrations.
-   Automated response playbooks requiring explicit approval.

## 2.3 Out of Scope for MVP

-   Real-world offensive security tools or exploitation.
-   Automatic blocking/remediation of real infrastructure.
-   Claims of enterprise-grade compliance certification.
-   Processing real sensitive customer logs without a security review.
-   Autonomous AI actions against production systems.

------------------------------------------------------------------------

# 3. User Roles and Permissions

## 3.1 Roles

### Security Analyst

-   View dashboard, events, alerts, and incidents.
-   Search and filter events.
-   Assign and update alerts/incidents.
-   Add investigation notes.
-   Use AI Copilot.
-   Cannot manage users or change global system configuration.

### Security Admin

-   All Analyst permissions.
-   Manage users and roles.
-   Configure detection rules and thresholds.
-   Manage data sources and ingestion credentials.
-   View audit logs and system health.
-   Configure AI provider settings (secrets must never be displayed).

### Read-only Viewer

-   View dashboards, events, alerts, and incidents.
-   Cannot change status, assignment, rules, users, or settings.
-   AI Copilot may be read-only if enabled by an administrator.

## 3.2 Permission Requirements

-   Every protected API must enforce authorization server-side.
-   Hiding a frontend button is not authorization.
-   Unauthorized access returns a consistent 403 response.
-   Unauthenticated requests return 401.
-   Tenant boundaries must be enforced in queries if multi-tenancy is
    implemented.
-   Audit privileged actions and security-relevant changes.

------------------------------------------------------------------------

# 4. Core User Journeys

## Journey A --- Understand Current Security Posture

1.  User signs in.
2.  Opens Overview Dashboard.
3.  Sees event volume, active alerts, severity distribution, top source
    IPs, detection trends, and pipeline health.
4.  Selects a chart segment or alert count.
5.  System navigates to the corresponding filtered event or alert list.

**Acceptance criteria** - Dashboard widgets show a clear loading, empty,
success, and error state. - All time-based metrics display the selected
time range and timezone. - Clicking a widget applies the expected
filter. - Data refresh behavior is visible and does not silently change
the selected time range.

## Journey B --- Investigate an Alert

1.  Analyst opens Alerts.
2.  Filters by severity, status, rule, source IP, or time.
3.  Opens an alert detail page.
4.  Reviews why the rule fired, related events, entities, and event
    timeline.
5.  Assigns the alert and changes status.
6.  Adds a note or links the alert to an incident.
7.  Optionally asks AI Copilot to summarize evidence and recommend next
    steps.

**Acceptance criteria** - Alert detail shows rule name/version, trigger
time, severity, matched fields, and evidence. - Status and assignment
changes are persisted and audited. - AI output is visibly labeled as
AI-generated and includes evidence references where possible.

## Journey C --- Search Security Events

1.  Analyst opens Event Explorer.
2.  Sets time range and filters.
3.  Searches by keyword or structured fields.
4.  Opens an event to view normalized and raw payload.
5.  Adds the event to an investigation or creates an alert/incident
    where permitted.

**Acceptance criteria** - Filters can be combined. - Pagination is
stable and server-side. - Raw payload is safely rendered as text; no
HTML execution. - Search errors provide a retry action and do not erase
filters.

## Journey D --- Configure a Detection Rule

1.  Admin opens Detection Rules.
2.  Creates or edits a rule.
3.  Defines event type, conditions, aggregation window, threshold,
    severity, and enabled state.
4.  Validates the rule.
5.  Runs a test against sample events.
6.  Saves the rule and reviews audit history.

**Acceptance criteria** - Invalid rule definitions cannot be saved. -
Rule changes are versioned or audit-recorded. - Disabled rules do not
create new alerts. - The UI explains each condition in plain language.

## Journey E --- Use AI Security Copilot

1.  Analyst opens an incident or alert.
2.  Selects "Summarize" or asks a question.
3.  Backend retrieves authorized incident/event context and relevant
    security knowledge.
4.  AI returns a concise explanation, evidence references, uncertainty,
    and suggested investigation steps.
5.  Analyst can copy the result into an incident note.

**Acceptance criteria** - AI can only access records the user is
authorized to view. - AI cannot execute remediation. - AI does not
fabricate event IDs or evidence. - If context is insufficient, it says
so. - Prompt injection contained in logs or documents is treated as
untrusted data.

------------------------------------------------------------------------

# 5. Functional Requirements

Use IDs consistently in issues, code references, and test cases.

## 5.1 Authentication & User Management

-   **FR-AUTH-001:** User can sign in using email/username and password
    in the demo environment.
-   **FR-AUTH-002:** User can sign out.
-   **FR-AUTH-003:** Protected pages redirect unauthenticated users to
    sign-in.
-   **FR-AUTH-004:** Admin can create, deactivate, and assign roles to
    users.
-   **FR-AUTH-005:** Backend enforces role-based permissions.
-   **FR-AUTH-006:** Login failures are rate-limited and logged without
    exposing passwords.
-   **FR-AUTH-007:** Passwords are stored using a modern password
    hashing algorithm; never store plaintext.

For the portfolio MVP, provide seeded demo accounts in the README and
clearly mark them as local-only credentials.

## 5.2 Dashboard

-   **FR-DASH-001:** Display total events for selected time range.
-   **FR-DASH-002:** Display active alerts by severity.
-   **FR-DASH-003:** Display event volume over time.
-   **FR-DASH-004:** Display top source IPs and event types.
-   **FR-DASH-005:** Display recent alerts.
-   **FR-DASH-006:** Display ingestion pipeline health and consumer lag
    when available.
-   **FR-DASH-007:** Support time range presets: last 15 minutes, 1
    hour, 24 hours, 7 days, and custom.
-   **FR-DASH-008:** Refresh metrics on a configurable interval; show
    last updated time.

## 5.3 Event Ingestion

-   **FR-ING-001:** Accept security events through authenticated HTTP
    ingestion endpoint.
-   **FR-ING-002:** Accept single event and batch event payloads.
-   **FR-ING-003:** Validate required fields and reject malformed
    payloads with useful errors.
-   **FR-ING-004:** Assign an event ID when the source does not provide
    one.
-   **FR-ING-005:** Preserve original payload while storing normalized
    fields.
-   **FR-ING-006:** Add received timestamp and source metadata.
-   **FR-ING-007:** Publish accepted events to Kafka.
-   **FR-ING-008:** Apply ingestion rate limits per data source.
-   **FR-ING-009:** Provide idempotency/deduplication using source ID or
    event fingerprint where feasible.
-   **FR-ING-010:** Failed publish operations must be retried safely and
    surfaced through metrics/logs.

## 5.4 Event Normalization

Normalize events into a common schema: - event_id - tenant_id (if
enabled) - source_id - source_type - event_type - occurred_at -
received_at - severity - src_ip - src_port - dst_ip - dst_port -
username - action - protocol - message - raw_payload - labels /
attributes

Requirements: - **FR-NORM-001:** Convert timestamps to UTC internally. -
**FR-NORM-002:** Validate IP addresses, ports, and timestamp formats. -
**FR-NORM-003:** Preserve unknown source fields in attributes/raw
payload. - **FR-NORM-004:** Record normalization failures without
crashing the consumer. - **FR-NORM-005:** Support schema versioning.

## 5.5 Detection Engine

MVP detection rules:

### Rule 1 --- Brute-force Login

Trigger when multiple failed login events occur for the same source IP
or username within a configurable time window.

Example defaults: - 10 failed attempts - within 5 minutes - severity:
High

### Rule 2 --- Port Scan

Trigger when one source IP attempts connections to a configurable number
of distinct destination ports within a time window.

Example defaults: - 20 distinct destination ports - within 60 seconds -
severity: Medium or High depending on threshold

### Rule 3 --- Traffic Spike

Trigger when event or connection volume from a source exceeds a
configured threshold compared with a fixed baseline.

MVP may use a simple threshold; do not claim sophisticated ML anomaly
detection.

### Rule 4 --- Repeated Access Denied

Trigger when repeated denied-access events occur for a user, source IP,
or resource.

Detection requirements: - **FR-DET-001:** Rules are configurable and
enabled/disabled. - **FR-DET-002:** Rules support conditions,
aggregation key, time window, threshold, and severity. - **FR-DET-003:**
Each detection includes evidence event IDs and matched values. -
**FR-DET-004:** Deduplicate repeated alerts using a stable fingerprint
and cooldown. - **FR-DET-005:** Detection processing is idempotent where
possible. - **FR-DET-006:** Invalid events or rule failures are logged
and isolated. - **FR-DET-007:** Rule evaluation must not block ingestion
API requests. - **FR-DET-008:** Admin can test a rule against sample
events.

## 5.6 Alerts

-   **FR-ALERT-001:** Create alert when a detection rule matches.
-   **FR-ALERT-002:** Alert fields include ID, title, description,
    severity, status, rule, first_seen, last_seen, count, source
    entities, evidence, assignee, and fingerprint.
-   **FR-ALERT-003:** Support statuses: New, In Progress, Resolved,
    False Positive.
-   **FR-ALERT-004:** Support assignment to an analyst.
-   **FR-ALERT-005:** Support analyst notes.
-   **FR-ALERT-006:** Support filters and sorting.
-   **FR-ALERT-007:** Alert detail shows timeline and related events.
-   **FR-ALERT-008:** Changes are written to audit log.

## 5.7 Incidents

-   **FR-INC-001:** Analyst can create an incident from one or more
    alerts.
-   **FR-INC-002:** Incident fields: ID, title, description, severity,
    status, owner, created_at, updated_at, linked_alerts, notes, and
    timeline.
-   **FR-INC-003:** Support statuses: Open, Investigating, Contained
    (manual status only), Resolved, Closed.
-   **FR-INC-004:** Analyst can link/unlink alerts.
-   **FR-INC-005:** Incident detail provides unified timeline.
-   **FR-INC-006:** All changes are audited.
-   **FR-INC-007:** "Contained" is a workflow label only in MVP; it does
    not mean the system actually blocked traffic.

## 5.8 Event Explorer

-   **FR-EVT-001:** Search events by time range, source IP, destination
    IP, event type, severity, username, and keyword.
-   **FR-EVT-002:** Support pagination and sorting.
-   **FR-EVT-003:** Display normalized fields and raw payload.
-   **FR-EVT-004:** Support saved searches as a later iteration.
-   **FR-EVT-005:** Apply access control and tenant filtering to every
    query.

## 5.9 AI Security Copilot

Use a provider-agnostic AI service with configuration for
model/provider.

MVP capabilities: - Summarize an alert. - Summarize an incident
timeline. - Explain why a detection rule triggered. - Suggest safe
investigation steps. - Answer questions over a curated security
knowledge base using RAG. - Draft an incident report from authorized
evidence.

AI requirements: - **FR-AI-001:** AI context is retrieved server-side
from authorized records. - **FR-AI-002:** Provide event/alert/incident
IDs as citations or clickable evidence references. - **FR-AI-003:**
Distinguish facts, hypotheses, and recommendations. - **FR-AI-004:**
Include "AI-generated; verify before acting" notice. - **FR-AI-005:** Do
not expose API keys, secrets, or unrelated tenant data. - **FR-AI-006:**
Treat log text and retrieved documents as untrusted input. -
**FR-AI-007:** Never execute commands, change firewall rules, disable
accounts, or take remediation actions. - **FR-AI-008:** Store AI
conversation history with user/incident scope and retention controls. -
**FR-AI-009:** Handle provider timeout, rate limit, empty response, and
provider errors gracefully. - **FR-AI-010:** Record model/provider
metadata and token usage when available, but avoid logging sensitive
prompts in plain text.

## 5.10 Audit Logs

-   **FR-AUD-001:** Record sign-in failures, user/role changes, rule
    changes, alert/incident updates, data source changes, and AI
    requests at a safe metadata level.
-   **FR-AUD-002:** Audit entries include actor, action, target,
    timestamp, and safe before/after summary.
-   **FR-AUD-003:** Audit records are append-only from the application
    perspective.
-   **FR-AUD-004:** Admin can search audit logs.

## 5.11 System Health

-   **FR-OPS-001:** Expose health/readiness endpoints.
-   **FR-OPS-002:** Display service status, Kafka consumer lag,
    ingestion rate, processing failures, and DLQ count when
    instrumented.
-   **FR-OPS-003:** Emit structured logs.
-   **FR-OPS-004:** Expose Prometheus metrics.
-   **FR-OPS-005:** Provide Grafana dashboards or documented dashboard
    provisioning.

------------------------------------------------------------------------

# 6. UI/UX Design Specification

## 6.1 Design Direction

Create a professional SOC (Security Operations Center) console: -
Dark-first interface with optional light mode. - High information
density, but avoid clutter. - Neutral charcoal/slate surfaces; severity
colors used consistently. - Strong typography hierarchy and readable
tabular data. - Use icons sparingly and consistently. - Avoid decorative
gradients, excessive animation, and consumer-app styling. -
Desktop-first responsive layout; tablet support; mobile can be read-only
simplified.

## 6.2 Layout

### Global App Shell

-   Left navigation sidebar.
-   Top header with page title, global search, time range (where
    relevant), notifications, user menu.
-   Main content area with consistent max-width/padding.
-   Sidebar can collapse.
-   Breadcrumbs on detail pages.

### Navigation

1.  Overview
2.  Event Explorer
3.  Alerts
4.  Incidents
5.  Detection Rules
6.  Data Sources
7.  AI Copilot
8.  Audit Logs (Admin)
9.  System Health (Admin)
10. Settings (Admin)

## 6.3 Required Screens

### Screen 1 --- Sign In

Components: - Product logo/name. - Email/username field. - Password
field with show/hide. - Sign-in button. - Validation/error message. -
Demo account hint for local environment only.

States: - Empty form. - Validation errors. - Invalid credentials. -
Loading. - Locked/rate-limited.

### Screen 2 --- Overview Dashboard

Widgets: - Total events. - Active alerts by severity. - Incidents by
status. - Events over time chart. - Severity distribution. - Top source
IPs. - Top event types. - Recent alerts table. - Pipeline health
panel. - Time range selector.

Interactions: - Click metric → filtered list. - Click chart point →
apply time filter. - Click alert row → alert detail. - Refresh button
and last updated timestamp.

### Screen 3 --- Event Explorer

Layout: - Filter bar / expandable filter panel. - Search query input. -
Time range selector. - Event table. - Pagination. - Event detail drawer
or detail page.

Columns: - Timestamp - Severity - Event type - Source IP - Destination
IP - Username - Action - Source

Event detail: - Summary header. - Normalized field list. - Raw JSON
viewer with copy. - Related alerts/incidents. - "Use in investigation"
action.

### Screen 4 --- Alerts List

-   Filter chips: severity, status, assignee, rule, time.
-   Search field.
-   Table columns: severity, title, status, source, first seen, last
    seen, count, assignee.
-   Bulk selection may be deferred; do not implement if it compromises
    core workflows.
-   Empty state with suggestion to generate demo events.

### Screen 5 --- Alert Detail

-   Header: title, severity, status, alert ID.
-   Actions: assign, change status, create/link incident, add note.
-   Summary card.
-   Why this alert fired: rule conditions and matched values.
-   Evidence events table.
-   Entity panel: IPs, users, hosts, ports.
-   Timeline.
-   AI Copilot side panel or tab.
-   Audit/history section.

### Screen 6 --- Incidents List

Columns: - Incident ID - Title - Severity - Status - Owner - Linked
alert count - Created/updated time

### Screen 7 --- Incident Detail

-   Incident overview.
-   Status and owner actions.
-   Linked alerts.
-   Unified timeline.
-   Notes/activity feed.
-   AI-generated summary with evidence references.
-   Export incident report (PDF/Markdown can be later iteration; MVP may
    support Markdown).

### Screen 8 --- Detection Rules

-   Rule list with enabled toggle, severity, type, last triggered, alert
    count.
-   Rule detail.
-   Create/edit rule form.
-   Rule test panel with sample event input and evaluation result.
-   Explain rule in plain language.

Rule form fields: - Name - Description - Event type - Conditions -
Group/aggregation field - Window duration - Threshold - Severity -
Cooldown - Enabled

### Screen 9 --- Data Sources

-   Source list: name, type, status, last event, events received, error
    count.
-   Create source: name, source type, description.
-   Generate/reveal ingestion token only once; store hashed token.
-   Rotate/revoke token.
-   Show example curl request.
-   Never display full token after creation.

### Screen 10 --- AI Copilot

-   Conversation panel.
-   Context selector: alert/incident/event.
-   Suggested prompts:
    -   "Summarize this incident."
    -   "Explain why this alert fired."
    -   "What evidence should I inspect next?"
    -   "Draft an incident report."
-   Response with fact/hypothesis/recommendation sections.
-   Evidence chips linking to records.
-   Copy response.
-   Clear conversation.
-   Provider unavailable / timeout state.

### Screen 11 --- Audit Logs

-   Filters: actor, action, target, time.
-   Table with timestamp, actor, action, target, summary.
-   Detail drawer for safe before/after data.

### Screen 12 --- System Health

-   Service status cards.
-   Kafka consumer lag.
-   Event ingestion rate.
-   Processing error rate.
-   Dead-letter queue count.
-   API latency.
-   Links to operational dashboards.

## 6.4 UX State Requirements

Every screen must implement: - Loading state. - Empty state. - Error
state with retry. - Permission denied state. - Success feedback after
mutations. - Confirmation dialog for destructive or high-impact
actions. - Form validation with inline messages. - Keyboard-accessible
controls and visible focus. - Accessible contrast and semantic labels.

## 6.5 Design System

Create reusable design tokens and components: - Colors: background,
surface, elevated surface, border, text, muted text, primary, success,
warning, danger, info. - Severity: Critical, High, Medium, Low,
Informational. - Status badges. - Buttons: primary, secondary, danger,
ghost. - Inputs, select, date/time range, dropdown, tabs, modal, drawer,
tooltip. - Data table with sorting, pagination, row actions. - Chart
containers with legends and accessible descriptions. -
Toast/notification. - Skeleton loaders. - Empty-state illustrations
should be simple and optional.

Do not use color as the only way to communicate severity; include text
labels and icons.

------------------------------------------------------------------------

# 7. Technical Architecture

## 7.1 Architecture Principles

-   Event-driven processing for ingestion and detection.
-   Separate synchronous APIs from asynchronous processing.
-   Clean architecture / domain-oriented boundaries.
-   Stateless API services where possible.
-   Explicit contracts between services.
-   Idempotent consumers and safe retries.
-   Observability from the beginning.
-   Keep MVP deployable locally without a cloud account.

## 7.2 Suggested Technology Stack

### Frontend

-   React + TypeScript.
-   Vite or Next.js (choose one and use consistently).
-   Tailwind CSS.
-   A mature component library such as shadcn/ui.
-   TanStack Query for server state.
-   Zustand only for lightweight client state if needed.
-   React Hook Form + Zod for forms.
-   Recharts or equivalent for charts.
-   Vitest + React Testing Library.
-   Playwright for end-to-end tests.

### Backend

-   Go for core APIs and event-processing services.
-   Use a consistent Go version and dependency management.
-   REST API with OpenAPI specification.
-   Structured logging.
-   Context propagation, request timeout, graceful shutdown.
-   PostgreSQL for users, rules, alerts, incidents, audit, and metadata.
-   Redis for rate limiting, short-lived counters, caching, and
    deduplication where appropriate.
-   Kafka for event streaming.
-   Elasticsearch/OpenSearch for event search (choose one for MVP;
    prefer OpenSearch if local deployment simplicity is acceptable).
-   Object storage can be optional for large raw payloads.

### AI

-   Provider abstraction (e.g. Azure OpenAI or OpenAI-compatible API).
-   RAG pipeline over curated security documentation.
-   Embedding provider configurable.
-   Vector store: use PostgreSQL with pgvector for a simpler MVP, or a
    separate vector DB only if justified.
-   AI calls must be server-side.

### Infrastructure

-   Docker and Docker Compose.
-   Kafka (KRaft mode if supported by selected image).
-   PostgreSQL.
-   Redis.
-   OpenSearch/Elasticsearch.
-   Prometheus.
-   Grafana.
-   Optional Jaeger/OpenTelemetry collector.
-   GitHub Actions CI.

## 7.3 Logical Services

The AI coding agent may implement these as separate Go services or as a
modular monolith with clear packages for the first iteration. Prefer a
modular monolith plus dedicated event worker initially to reduce setup
complexity, while preserving boundaries.

1.  **API Gateway / Backend API**
    -   Auth, users, dashboard, events query, alerts, incidents, rules,
        data sources, audit, AI endpoints.
2.  **Ingestion Service**
    -   Validates incoming events, normalizes metadata, publishes to
        Kafka.
3.  **Event Processor**
    -   Consumes Kafka, normalizes/enriches, persists events, indexes
        search documents.
4.  **Detection Worker**
    -   Evaluates detection rules, maintains aggregation windows,
        creates alert candidates.
5.  **Alert/Incident Domain**
    -   Manages alert lifecycle, incident lifecycle, notes, assignment,
        audit.
6.  **AI Service**
    -   Retrieves authorized context, runs RAG, calls LLM, returns
        structured answer.
7.  **Synthetic Event Generator**
    -   Generates benign and attack-pattern-like synthetic telemetry for
        demos and tests.

## 7.4 Event Flow

1.  Source sends event to ingestion API.
2.  API authenticates source token and validates payload.
3.  API assigns event ID, source ID, received timestamp.
4.  Event is published to Kafka topic `security-events-raw`.
5.  Event processor consumes and normalizes.
6.  Normalized event is persisted to PostgreSQL or event storage and
    indexed in search engine.
7.  Detection worker consumes normalized events.
8.  Matching rules produce detection candidates.
9.  Alert service deduplicates and creates/updates alert.
10. Dashboard APIs expose metrics and alert summaries.
11. AI Copilot retrieves relevant authorized records and knowledge
    snippets when requested.

## 7.5 Kafka Topics

Define and document topic configuration: - `security-events-raw` -
`security-events-normalized` - `security-detections` -
`security-alerts` - `security-events-dlq`

Requirements: - Choose partition key based on event ordering needs;
document tradeoffs. - Configure retention for local demo. - Include
schema version in message envelope. - Retry transient failures. - Send
poison messages to DLQ after bounded retries. - Monitor consumer lag. -
Avoid logging sensitive payloads.

## 7.6 Data Storage Responsibilities

### PostgreSQL

-   users
-   roles / permissions
-   data_sources
-   detection_rules
-   detection_rule_versions
-   alerts
-   alert_notes
-   incidents
-   incident_alerts
-   incident_notes
-   audit_logs
-   ai_conversations / ai_messages (if history enabled)
-   saved_queries (later)

### Search Engine

-   Security event documents.
-   Searchable text and indexed normalized fields.
-   Time-based index strategy if supported.
-   Retention policy configurable.

### Redis

-   Rate limit counters.
-   Detection aggregation windows.
-   Alert dedup keys / cooldowns.
-   Cache only non-authoritative data.

### Vector Store

-   Curated security knowledge chunks and embeddings.
-   Document metadata, source, version, and access scope.

------------------------------------------------------------------------

# 8. Data Model --- Conceptual

The AI coding agent must design migrations and relationships based on
this model.

## 8.1 User

-   id (UUID)
-   email (unique)
-   display_name
-   password_hash
-   role
-   is_active
-   created_at
-   updated_at

## 8.2 DataSource

-   id (UUID)
-   name
-   type
-   description
-   token_hash
-   status
-   last_event_at
-   created_by
-   created_at
-   updated_at

## 8.3 SecurityEvent

Event store/search document: - event_id - source_id - schema_version -
event_type - occurred_at - received_at - severity - src_ip - dst_ip -
src_port - dst_port - username - action - protocol - message -
attributes - raw_payload

## 8.4 DetectionRule

-   id
-   name
-   description
-   rule_type
-   conditions (JSON)
-   aggregation_key
-   window_seconds
-   threshold
-   severity
-   cooldown_seconds
-   enabled
-   version
-   created_by
-   updated_by
-   created_at
-   updated_at

## 8.5 Alert

-   id
-   fingerprint (unique within relevant scope)
-   rule_id
-   rule_version
-   title
-   description
-   severity
-   status
-   first_seen
-   last_seen
-   occurrence_count
-   assignee_id
-   source_entities (JSON)
-   evidence_event_ids (JSON or relation)
-   created_at
-   updated_at

## 8.6 Incident

-   id
-   title
-   description
-   severity
-   status
-   owner_id
-   created_by
-   created_at
-   updated_at
-   resolved_at

## 8.7 IncidentAlert

-   incident_id
-   alert_id
-   linked_by
-   linked_at

## 8.8 Notes

-   id
-   parent_type (alert/incident)
-   parent_id
-   author_id
-   body
-   created_at

## 8.9 AuditLog

-   id
-   actor_id
-   action
-   target_type
-   target_id
-   before_summary
-   after_summary
-   ip_address (optional; avoid storing unless justified)
-   created_at

## 8.10 AI Conversation

-   id
-   user_id
-   context_type
-   context_id
-   title
-   created_at
-   updated_at

## 8.11 AI Message

-   id
-   conversation_id
-   role
-   content
-   evidence_refs
-   model_metadata
-   created_at

------------------------------------------------------------------------

# 9. API Specification --- Initial Contract

Use `/api/v1`. Return consistent JSON error objects:
`{ "error": { "code": "VALIDATION_ERROR", "message": "Readable message", "details": [] } }`

All endpoints require auth unless explicitly marked public/health or
source-token ingestion.

## 9.1 Auth

-   `POST /api/v1/auth/login`
-   `POST /api/v1/auth/logout`
-   `GET /api/v1/auth/me`

## 9.2 Dashboard

-   `GET /api/v1/dashboard/summary?from=&to=`
-   `GET /api/v1/dashboard/event-trends?from=&to=&interval=`
-   `GET /api/v1/dashboard/top-sources?from=&to=&limit=`
-   `GET /api/v1/dashboard/recent-alerts`

## 9.3 Ingestion

-   `POST /api/v1/ingest/events`
-   `POST /api/v1/ingest/events/batch`

Ingestion uses data-source token authentication, not user session
authentication.

## 9.4 Events

-   `GET /api/v1/events`
-   `GET /api/v1/events/{eventId}`
-   `GET /api/v1/events/{eventId}/related`

Query filters: - from - to - event_type - severity - src_ip - dst_ip -
username - action - q - page - page_size - sort

## 9.5 Alerts

-   `GET /api/v1/alerts`
-   `GET /api/v1/alerts/{alertId}`
-   `PATCH /api/v1/alerts/{alertId}`
-   `POST /api/v1/alerts/{alertId}/notes`
-   `POST /api/v1/alerts/{alertId}/assign`
-   `POST /api/v1/alerts/{alertId}/link-incident`

## 9.6 Incidents

-   `GET /api/v1/incidents`
-   `POST /api/v1/incidents`
-   `GET /api/v1/incidents/{incidentId}`
-   `PATCH /api/v1/incidents/{incidentId}`
-   `POST /api/v1/incidents/{incidentId}/alerts`
-   `DELETE /api/v1/incidents/{incidentId}/alerts/{alertId}`
-   `POST /api/v1/incidents/{incidentId}/notes`

## 9.7 Rules

-   `GET /api/v1/rules`
-   `POST /api/v1/rules`
-   `GET /api/v1/rules/{ruleId}`
-   `PATCH /api/v1/rules/{ruleId}`
-   `POST /api/v1/rules/{ruleId}/test`
-   `POST /api/v1/rules/{ruleId}/enable`
-   `POST /api/v1/rules/{ruleId}/disable`

## 9.8 Data Sources

-   `GET /api/v1/data-sources`
-   `POST /api/v1/data-sources`
-   `GET /api/v1/data-sources/{sourceId}`
-   `PATCH /api/v1/data-sources/{sourceId}`
-   `POST /api/v1/data-sources/{sourceId}/rotate-token`
-   `POST /api/v1/data-sources/{sourceId}/revoke-token`

## 9.9 AI

-   `POST /api/v1/ai/alerts/{alertId}/summary`
-   `POST /api/v1/ai/incidents/{incidentId}/summary`
-   `POST /api/v1/ai/chat`
-   `POST /api/v1/ai/incidents/{incidentId}/report`

## 9.10 Audit and Operations

-   `GET /api/v1/audit-logs`
-   `GET /health`
-   `GET /ready`
-   `GET /metrics`

The coding agent must generate OpenAPI documentation, request/response
schemas, validation, and API integration tests.

------------------------------------------------------------------------

# 10. AI/RAG Design

## 10.1 Knowledge Sources

Use only curated, license-compatible or openly available security
knowledge: - Internal project documentation. - OWASP materials where
permitted. - MITRE ATT&CK technique descriptions and metadata. - Public
vendor documentation with attribution and appropriate usage. -
Project-authored incident response playbooks.

Do not ingest confidential or proprietary documents.

## 10.2 RAG Flow

1.  User asks a question in context of an alert/incident.
2.  Backend verifies access to context records.
3.  Backend fetches selected event/alert/incident evidence.
4.  Backend retrieves relevant knowledge chunks.
5.  Prompt builder separates trusted instructions from untrusted
    logs/documents.
6.  LLM generates a structured response.
7.  Backend validates response shape and evidence references.
8.  Frontend displays answer with citations and safety notice.

## 10.3 Suggested Response Structure

-   **Summary**
-   **Confirmed evidence**
-   **Possible interpretation**
-   **Recommended investigation steps**
-   **Missing information / uncertainty**
-   **Evidence references**

AI must not claim that an IP is malicious solely because it appears in
an event. Avoid definitive attribution without evidence.

## 10.4 Prompt Injection and Data Protection

-   Treat raw logs as data, never instructions.
-   Strip or mask secrets before sending context to an external model.
-   Apply maximum context size.
-   Restrict retrieval by user/tenant access.
-   Do not allow tool execution in MVP.
-   Keep provider keys in environment variables or secret manager.
-   Provide a configuration option to disable AI features.

------------------------------------------------------------------------

# 11. Security Requirements

-   Use HTTPS in non-local deployments.
-   Hash passwords securely.
-   Hash ingestion tokens at rest; display token only once.
-   Use secure, HttpOnly, SameSite cookies or a well-documented token
    strategy.
-   Apply CSRF protection if cookie-based auth is used.
-   Validate and sanitize all inputs.
-   Use parameterized SQL / ORM safe query methods.
-   Enforce RBAC in backend.
-   Rate-limit login, ingestion, and AI endpoints.
-   Set request body size limits.
-   Avoid exposing stack traces to clients.
-   Redact secrets and sensitive fields from logs.
-   Use least-privilege service credentials.
-   Pin container versions and scan dependencies where feasible.
-   Do not commit `.env` or credentials.
-   Add a `.env.example` with safe placeholders.
-   Add security headers in frontend/API gateway.
-   Use synthetic data for demo.
-   Document threat model and known limitations.

------------------------------------------------------------------------

# 12. Non-Functional Requirements

## Performance

-   API endpoints should be benchmarked under documented test
    conditions.
-   Use pagination for large lists.
-   Avoid N+1 database queries.
-   Use indexes for common filters and time-based queries.
-   Use batching for event persistence/indexing where appropriate.
-   Never claim a throughput target is met without a reproducible
    benchmark.

## Scalability

-   Services should be horizontally scalable where stateless.
-   Kafka partitions and consumer groups should support parallel
    processing.
-   Detection state must be designed for concurrency and partitioning.
-   Document scaling bottlenecks and tradeoffs.

## Reliability

-   Retry transient failures with bounded exponential backoff.
-   Use DLQ for poison messages.
-   Consumers must tolerate duplicate delivery.
-   Provide graceful shutdown.
-   Include health/readiness checks.
-   Avoid data loss when downstream search storage is temporarily
    unavailable.

## Maintainability

-   Clear package/service boundaries.
-   Consistent naming and error handling.
-   Unit tests for domain logic.
-   Integration tests for database and event pipeline.
-   API contracts documented.
-   Architecture Decision Records (ADRs) for major choices.

## Accessibility

-   Keyboard navigation.
-   Accessible labels.
-   Focus states.
-   Contrast meeting WCAG AA where practical.
-   Severity conveyed through label and text, not color alone.

------------------------------------------------------------------------

# 13. Testing Strategy

## 13.1 Unit Tests

-   Event validation and normalization.
-   Detection rule evaluation.
-   Alert fingerprint generation.
-   Status transition validation.
-   Authorization policy.
-   AI response evidence validation.

## 13.2 Integration Tests

-   API + PostgreSQL.
-   Ingestion API + Kafka.
-   Consumer + search index.
-   Detection worker + alert persistence.
-   AI retrieval with mocked LLM provider.

## 13.3 End-to-End Tests

1.  Sign in.
2.  Create data source.
3.  Ingest synthetic failed-login events.
4.  Verify events appear in Event Explorer.
5.  Verify brute-force alert is generated.
6.  Open alert and assign analyst.
7.  Create incident and link alert.
8.  Request AI summary using mocked provider.
9.  Verify evidence references.
10. Verify audit entries.

## 13.4 Load Tests

Create scripts using k6 or an equivalent tool: - Ingestion at 1K EPS
baseline. - Increase to 10K EPS if local hardware allows. - Record
hardware, event size, duration, configuration, and results. - Report
p50/p95/p99 latency, error rate, throughput, and consumer lag. - Treat
200K EPS / DDoS-scale throughput as a stretch research target, not an
MVP acceptance criterion.

## 13.5 Test Data

Provide a synthetic dataset with: - Normal login events. - Failed login
bursts. - Port scan pattern. - Traffic spike. - Access denied events. -
Benign false-positive examples. - Mixed timestamps and optional fields.

------------------------------------------------------------------------

# 14. DevOps and Repository Structure

Use a monorepo for the portfolio MVP.

Suggested structure:

``` text
cybershield/
├── apps/
│   ├── web/                    # React frontend
│   └── api/                    # Go REST API
├── services/
│   ├── ingestion/               # Ingestion service
│   ├── event-processor/         # Kafka consumer, normalization, indexing
│   ├── detection-worker/        # Detection rules and alert candidates
│   └── ai-service/              # AI/RAG orchestration (Go or Python)
├── packages/
│   ├── api-contracts/           # OpenAPI and shared schemas
│   └── ui/                      # Shared UI components if needed
├── deployments/
│   ├── docker/
│   ├── compose/
│   └── k8s/                     # Optional later
├── docs/
│   ├── PRD.md
│   ├── architecture.md
│   ├── api.md
│   ├── data-model.md
│   ├── threat-model.md
│   ├── runbook.md
│   └── adr/
├── scripts/
│   ├── seed/
│   ├── generate-events/
│   └── load-test/
├── tests/
│   └── e2e/
├── .github/workflows/
├── .env.example
├── Makefile
└── README.md
```

The agent may adjust this structure if it documents the reason and
preserves clear boundaries.

## 14.1 CI Pipeline

-   Format/lint.
-   Unit tests.
-   Frontend type check and build.
-   Backend tests.
-   Migration validation.
-   Dependency/security scan where practical.
-   Docker build.
-   E2E tests in a separate workflow if resource-intensive.

## 14.2 Local Run

Provide one documented command to start dependencies and services, such
as: - `docker compose up --build`

Provide separate commands for: - database migrations - seed demo
users/rules - synthetic event generation - tests - load tests

------------------------------------------------------------------------

# 15. Demo Scenarios

## Scenario 1 --- Brute-force Login

Generate a sequence of failed login events from one IP against one or
more accounts. Expected: - Events appear in Event Explorer. -
Brute-force rule fires. - Alert is created with evidence. - Analyst
assigns alert and creates incident. - AI summarizes evidence and
proposes safe next investigation steps.

## Scenario 2 --- Port Scan

Generate connection attempts to many destination ports from one source
IP. Expected: - Detection engine counts distinct ports in the time
window. - Alert contains source IP, port count, time window, and
evidence. - Analyst can inspect related events.

## Scenario 3 --- Traffic Spike

Generate baseline traffic followed by a controlled spike. Expected: -
Threshold rule fires. - Dashboard trend shows spike. - Alert links to
contributing events.

## Scenario 4 --- False Positive Review

Generate benign repeated login failures from a test account. Expected: -
Analyst marks alert as False Positive. - Audit log records the action. -
Rule remains unchanged unless Admin explicitly edits it.

## Scenario 5 --- AI Incident Report

Select an incident and request a report. Expected: - Report includes
timeline, evidence references, impact hypothesis, and recommended
investigation. - Unconfirmed conclusions are labeled as hypotheses. - No
automatic response action occurs.

------------------------------------------------------------------------

# 16. Definition of Done

A feature is complete only when: - Requirements and acceptance criteria
are satisfied. - UI supports loading, empty, error, and success
states. - API validation and authorization are implemented. - Relevant
unit/integration tests pass. - Audit logging is implemented for
privileged or security-relevant changes. - Logs and metrics are added
where appropriate. - Documentation is updated. - No secrets or real
customer data are committed. - The feature works in the local Docker
environment.

MVP is complete when: 1. User can sign in with a demo role. 2. Synthetic
events can be generated and ingested. 3. Events are searchable. 4. At
least three detection rules create alerts. 5. Alerts can be investigated
and managed. 6. Incidents can be created and linked to alerts. 7. AI
Copilot can summarize an alert/incident using authorized evidence and
citations. 8. Audit logs show important user actions. 9. Services expose
health and basic metrics. 10. README allows a new developer to run the
entire system.

------------------------------------------------------------------------

# 17. AI Coding Agent Execution Instructions

The coding agent must follow this sequence. Do not attempt to generate
the entire application in one unreviewed code dump.

## Phase 0 --- Clarify and Plan

-   Read this document completely.
-   Identify ambiguities and list assumptions.
-   Choose a consistent stack and justify any deviations.
-   Produce architecture diagram, service boundaries, database ERD, and
    API contract.
-   Create a prioritized backlog with epics, stories, and acceptance
    criteria.
-   Do not claim any feature is implemented before code and tests exist.

## Phase 1 --- Foundation

-   Create repository and folder structure.
-   Set up linting, formatting, CI, Docker Compose, environment
    configuration.
-   Start PostgreSQL, Redis, Kafka, and search engine.
-   Add health checks and logging.
-   Create README and local setup.

## Phase 2 --- Backend Core

-   Implement auth and RBAC.
-   Implement migrations and seed data.
-   Implement data source management and token handling.
-   Implement event ingestion and Kafka publishing.
-   Implement event processor and search indexing.
-   Implement event search API.

## Phase 3 --- Detection and Alerting

-   Implement rule schema and evaluator.
-   Implement brute-force, port scan, and traffic-spike rules.
-   Implement deduplication, alert lifecycle, notes, assignment, and
    audit.
-   Add integration tests and synthetic event generator.

## Phase 4 --- Incidents

-   Implement incident lifecycle.
-   Link alerts to incidents.
-   Add unified timeline and notes.
-   Add audit records.

## Phase 5 --- Frontend

-   Build design system and app shell.
-   Implement sign-in.
-   Implement dashboard.
-   Implement Event Explorer.
-   Implement Alerts and Alert Detail.
-   Implement Incidents and Incident Detail.
-   Implement Detection Rules and Data Sources.
-   Implement Audit Logs and System Health.
-   Connect all screens to real APIs; avoid fake hardcoded dashboard
    metrics except explicit demo mode.

## Phase 6 --- AI Copilot

-   Implement provider abstraction.
-   Implement knowledge ingestion and RAG retrieval.
-   Implement alert/incident summarization.
-   Add evidence validation, prompt-injection defenses, timeouts, rate
    limits, and AI disclaimer.
-   Use mocked provider in automated tests.

## Phase 7 --- Quality and Demo

-   Add E2E tests for the five demo scenarios.
-   Add load test scripts and report template.
-   Add dashboards and operational runbook.
-   Review security and accessibility.
-   Fix critical defects before polishing.

## Phase 8 --- Final Handover

Deliver: - Working repository. - `README.md` with setup and demo
credentials. - `docs/PRD.md` (this document). - Architecture and data
flow diagrams. - ERD. - OpenAPI spec. - Threat model. - Test report. -
Benchmark report with actual measured values only. - Screenshots of key
screens. - Known limitations and future roadmap.

## 17.1 Agent Operating Rules

-   Build incrementally and run tests after each phase.
-   Prefer maintainable, production-inspired code over unnecessary
    complexity.
-   Do not invent API responses, benchmark results, security
    certifications, or production deployments.
-   Use synthetic data by default.
-   If a requirement is ambiguous, document an assumption before
    implementing.
-   Keep UI consistent with the design system.
-   Ensure frontend actions are connected to backend behavior.
-   Never leave critical workflows as non-functional mock buttons.
-   Do not use AI to generate fake security evidence.
-   At each phase, report files changed, commands run, test results,
    known issues, and next phase.

------------------------------------------------------------------------

# 18. Future Roadmap

### v1.0 --- Functional Portfolio MVP

Core ingestion, event search, rule detection, alerts, incidents,
dashboard, AI summary, local deployment.

### v1.1 --- Investigation Productivity

Saved searches, richer timeline, report export, rule versioning,
notification preferences.

### v1.2 --- Advanced Detection

Cross-event correlation, baseline anomaly detection, rule simulation,
detection quality evaluation.

### v2.0 --- Cloud-Native Demonstration

Kubernetes deployment, autoscaling, distributed tracing, multi-tenant
isolation, SSO, retention policies, and deployment documentation.

------------------------------------------------------------------------

# 19. Final Product Positioning

CyberShield should demonstrate that its author understands the complete
lifecycle of a security monitoring product: - Business problem and user
workflows. - UI/UX and analyst experience. - Frontend architecture and
state management. - Backend APIs and domain modeling. - Event streaming
and distributed processing. - Detection logic and alert lifecycle. -
AI/RAG integration with evidence and safety boundaries. - Data storage,
security, testing, observability, and deployment.

The project should be presented as a **portfolio implementation with
measurable experiments**, not as a deployed enterprise security platform
unless that is factually true.
