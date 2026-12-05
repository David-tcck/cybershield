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
| S | Credential stuffing on login | PBKDF2-SHA256 600k (ADR-0005), per-IP+email rate limit, audit on failure, identical error and timing for unknown users | ✅ tested |
| S | Stolen ingestion token | Token hashed (SHA-256) at rest, shown once, rotate/revoke, per-source rate limit | ✅ tested |
| T | Tampering with audit logs | Store exposes append and read only; no update/delete API. DB trigger + grants when PostgreSQL lands | 🟡 |
| T | Forged events from one source impersonating another | `source_id` taken from the authenticated token, never from the payload | ✅ tested |
| R | Analyst denies changing an alert | Audit entries with actor, before/after | ✅ tested |
| I | XSS via raw log payloads | Raw payload rendered as text in `<pre>`; React escaping; `dangerouslySetInnerHTML` banned by ESLint; CSP header on the console | ✅ tested |
| I | SQL injection via filters | Parameterized queries only; sort fields from allow-list (applies when the SQL adapter is written) | n/a in memory mode |
| I | OpenSearch query injection via `q` | 256-char limit; substring match in memory mode; `simple_query_string` when OpenSearch lands | 🟡 |
| I | Secrets leaked to LLM or logs | Masking before prompt; logger never logs bodies; AI audit stores metadata only | ✅ tested |
| I | Prompt injection in log text ("ignore previous instructions…") | Untrusted-data delimiters, no tools, output schema validation, evidence ID validation, block-terminator neutralised | ✅ tested |
| D | Ingestion flood | Body size limit (1 MiB single, 5 MiB batch), max 1000 events/batch, per-source rate limit, bounded bus buffers → 503 backpressure | ✅ (ingestion shares a process with the API in all-in-one mode) |
| D | Slowloris | `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout` on all servers | ✅ |
| E | Viewer calls analyst endpoints | Server-side RBAC policy per route; tests for 401/403 on every role | ✅ tested |
| E | CSRF on cookie-authenticated mutations | `SameSite=Lax` + `X-CSRF-Token` session-bound token in `X-CSRF-Token` | ✅ tested |

## Additional controls implemented
- Deactivating a user ends their sessions immediately.
- Ingestion tokens are accepted only on ingestion routes; session cookies are not accepted there.
- AI: no tools, kill switch, per-user rate limit, timeouts, viewer access off by default, conversations private to their owner.
- Demo accounts are seeded only when `SEED_DEMO=true` (default only when `APP_ENV=local`).

## Known limitations
- All state is in process memory (ADR-0005): no encryption at rest, no durability.
- Rate limiters are per process; behind several replicas they must move to Redis.
- Client IP is the TCP peer; behind a reverse proxy all users share one IP for login throttling until trusted `X-Forwarded-For` handling is added.
- No password change / reset flow, no MFA, no account lockout notifications.
- Single-tenant; no tenant isolation.
- Local compose disables OpenSearch security plugin and uses default service passwords from `.env`.
- No TLS between internal services locally.
