# Assumptions & Open Questions (Phase 0)

Each assumption below is a decision taken where the PRD is ambiguous. Revisit
any of them by opening an ADR.

| # | Topic | Assumption | PRD ref |
|---|-------|-----------|---------|
| A1 | Tenancy | MVP is **single-tenant**. `tenant_id` columns are *not* created yet; every query goes through a repository layer so a tenant filter can be added in one place later. | §2.2, §3.2 |
| A2 | Service layout | **Modular monolith + dedicated workers**: one Go module (`backend/`) producing four binaries: `api`, `ingestion`, `event-processor`, `detection-worker`. AI/RAG lives as a package inside `api`. | §7.3 |
| A3 | Frontend | React + TypeScript + **Vite** SPA (not Next.js). | §7.2 |
| A4 | Search engine | **OpenSearch 2.x**, single node, security plugin disabled for local only. | §7.2 |
| A5 | Event store of record | OpenSearch is the event store for MVP (search + retrieval). PostgreSQL does **not** store every raw event; it stores alerts/incidents with `evidence_event_ids`. Kafka retention covers re-indexing if OpenSearch is down. | §7.4 step 6, §12 Reliability |
| A6 | Auth | Session cookie (HttpOnly, SameSite=Lax, Secure outside local) backed by a PostgreSQL `sessions` table; CSRF via double-submit token header `X-CSRF-Token`. | §11 |
| A7 | Password hashing | **Argon2id** (fallback bcrypt only if the dependency is unavailable). | FR-AUTH-007 |
| A8 | Roles | Exactly three roles: `admin`, `analyst`, `viewer`. One role per user. | §3 |
| A9 | Kafka partition key | `security-events-*`: key = `src_ip` (falls back to `source_id`). Keeps all events from one IP on one partition, so per-IP windows (brute-force, port scan, spike) are evaluated by a single consumer without cross-node coordination. Username-keyed rules accept cross-partition counts via Redis. See ADR-003. | §7.5 |
| A10 | Detection state | Sliding windows in **Redis** (sorted sets / HyperLogLog-free exact sets) keyed by `rule_id:agg_value`. Cooldown/dedup keys in Redis with TTL; alert fingerprint unique in PostgreSQL as the source of truth. | §7.6 |
| A11 | Delivery semantics | At-least-once end to end; consumers are idempotent (event_id dedup on index = OpenSearch `_id`; alert upsert by fingerprint). No "exactly-once" claims. | §12 |
| A12 | AI provider | OpenAI-compatible HTTP API (works with OpenAI, Azure OpenAI, local Ollama/LM Studio). A **mock provider** is the default when `AI_PROVIDER` is unset; AI can be disabled with `AI_ENABLED=false`. | §5.9, §10.4 |
| A13 | Vector store | PostgreSQL + **pgvector**. | §7.2 |
| A14 | Time | All timestamps stored UTC; API accepts/returns RFC 3339. UI renders in the browser timezone and shows it. | FR-NORM-001 |
| A15 | Incident report export | Markdown only in MVP. | Screen 7 |
| A16 | Bulk alert actions | Deferred. | Screen 4 |
| A17 | Load targets | 1K EPS baseline is the only performance acceptance target; numbers are reported only after measurement. | §13.4 |

## Open questions for the product owner
1. Retention period for events in local demo (default proposal: 7 days in OpenSearch, 24h in Kafka).
2. Should Viewer see AI Copilot at all by default? (Proposal: off; admin toggles.)
3. Is "Repeated Access Denied" (Rule 4) required for MVP sign-off, given DoD needs only three rules? (Proposal: implement, it reuses the threshold evaluator.)
