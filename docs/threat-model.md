# Threat Model (STRIDE, MVP scope)

Scope: local Docker deployment of a portfolio project with synthetic data.

## Assets
User credentials & sessions · ingestion tokens · AI provider key · alert/incident
records · audit log integrity · availability of the pipeline.

## Trust boundaries
1. Browser ↔ `api` (session cookie)
2. Data source ↔ `ingestion` (bearer token)
3. Services ↔ Kafka/Postgres/Redis/OpenSearch (internal network, service credentials)
4. `api` ↔ external LLM provider (TLS, API key)
5. Log content ↔ AI prompt (untrusted text entering an instruction-following model)

## Threats and mitigations

| STRIDE | Threat | Mitigation | Status |
|--------|--------|-----------|--------|
| S | Credential stuffing on login | Argon2id, per-IP+per-email rate limit, audit on failure, generic error message | planned (E1) |
| S | Stolen ingestion token | Token hashed (SHA-256) at rest, shown once, rotate/revoke, per-source rate limit | planned (E2) |
| T | Tampering with audit logs | Append-only trigger + DB grants; no update/delete API | planned (E5) |
| T | Forged events from one source impersonating another | `source_id` taken from the authenticated token, never from the payload | planned (E2) |
| R | Analyst denies changing an alert | Audit entries with actor, before/after | planned (E5) |
| I | XSS via raw log payloads | Raw payload rendered as text in `<pre>`; React escaping; no `dangerouslySetInnerHTML`; CSP header | planned (E3) |
| I | SQL injection via filters | Parameterized queries only; sort fields from allow-list | planned |
| I | OpenSearch query injection via `q` | `simple_query_string` with fixed field list; length limit | planned (E3) |
| I | Secrets leaked to LLM or logs | Masking before prompt; logger never logs request bodies on ingestion | planned (E7) |
| I | Prompt injection in log text ("ignore previous instructions…") | Untrusted-data delimiters, no tools, output schema validation, evidence ID validation | planned (E7) |
| D | Ingestion flood | Body size limit (1 MiB single, 5 MiB batch), max 1000 events/batch, per-source rate limit, ingestion isolated from `api` | 🟡 body limit implemented |
| D | Slowloris | `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout` on all servers | ✅ |
| E | Viewer calls analyst endpoints | Server-side RBAC policy per route; tests for 401/403 | 🟡 policy + tests |
| E | CSRF on cookie-authenticated mutations | `SameSite=Lax` + `X-CSRF-Token` double-submit | planned (E1) |

## Known limitations
- Single-tenant; no tenant isolation.
- Local compose disables OpenSearch security plugin and uses default service passwords from `.env`.
- No TLS between internal services locally.
