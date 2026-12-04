# Backlog (prioritized)

Legend: **P0** = needed for MVP Definition of Done, **P1** = MVP nice-to-have, **P2** = later.
Status: ✅ done (code + tests in repo) · 🟡 partial · ⬜ not started.

## Epic E0 — Foundation (Phase 1)
| ID | Story | Pri | Status |
|----|-------|-----|--------|
| E0-1 | Monorepo layout, Makefile, `.env.example`, `.gitignore` | P0 | ✅ |
| E0-2 | Go module with 4 binaries; config from env; JSON structured logging | P0 | ✅ |
| E0-3 | HTTP server: timeouts, body limit, request ID, panic recovery, graceful shutdown | P0 | ✅ |
| E0-4 | `/health`, `/ready` (pluggable checks), `/metrics` (Prometheus text format) | P0 | ✅ |
| E0-5 | Consistent JSON error envelope | P0 | ✅ |
| E0-6 | Docker Compose: Postgres+pgvector, Redis, Kafka (KRaft), OpenSearch, Prometheus, Grafana, services | P0 | ✅ (not run in CI yet) |
| E0-7 | GitHub Actions: Go vet/test, web typecheck/lint/test/build | P0 | ✅ |
| E0-8 | Vite + React + TS + Tailwind web app shell, design tokens, sidebar/nav, routes | P0 | ✅ |

## Epic E1 — Auth & RBAC (FR-AUTH-*)
| ID | Story | Pri | Status |
|----|-------|-----|--------|
| E1-1 | Migrations: users, sessions; seed admin/analyst/viewer | P0 | ⬜ |
| E1-2 | Login/logout/me; Argon2id; session cookie + CSRF | P0 | ⬜ |
| E1-3 | Login rate limit (Redis) + audit on failure | P0 | ⬜ |
| E1-4 | RBAC policy table + middleware; 401/403 consistency tests | P0 | 🟡 policy table + tests done, no HTTP wiring |
| E1-5 | Admin user management | P1 | ⬜ |
| E1-6 | Sign-in screen with all states | P0 | ⬜ |

## Epic E2 — Data sources & ingestion (FR-ING-*)
| E2-1 | data_sources table; token generate/hash/rotate/revoke | P0 | ⬜ |
| E2-2 | Event validation + normalization (pure functions) | P0 | 🟡 validation + normalization + tests done |
| E2-3 | Ingestion single + batch endpoints → Kafka | P0 | ⬜ |
| E2-4 | Per-source rate limit; idempotency via event_id/fingerprint | P0 | ⬜ |
| E2-5 | Data Sources screen (token shown once, curl example) | P0 | ⬜ |
| E2-6 | Synthetic event generator (4 attack patterns + benign + FP) | P0 | ⬜ |

## Epic E3 — Event processing & search (FR-NORM, FR-EVT)
| E3-1 | event-processor consumer, bulk index, DLQ, retries | P0 | ⬜ |
| E3-2 | OpenSearch index template + daily indices | P0 | ⬜ |
| E3-3 | Events search API with all filters, stable pagination | P0 | ⬜ |
| E3-4 | Event Explorer screen + detail drawer (raw JSON as text) | P0 | ⬜ |

## Epic E4 — Detection (FR-DET-*)
| E4-1 | Rule schema, validation, plain-language explanation | P0 | ⬜ |
| E4-2 | Threshold + distinct-count evaluators with in-memory window (unit-testable) | P0 | ⬜ |
| E4-3 | Redis window store, cooldown, fingerprint dedup | P0 | ⬜ |
| E4-4 | detection-worker consumer → alert upsert | P0 | ⬜ |
| E4-5 | Seed rules: brute-force, port scan, traffic spike, access denied | P0 | ⬜ |
| E4-6 | Rule test endpoint + Detection Rules screen | P1 | ⬜ |

## Epic E5 — Alerts & incidents (FR-ALERT, FR-INC, FR-AUD)
| E5-1 | Alerts API: list/filter/sort, detail, status transitions, assign, notes | P0 | ⬜ |
| E5-2 | Incidents API: create from alerts, link/unlink, status, notes, timeline | P0 | ⬜ |
| E5-3 | Append-only audit log + Audit screen | P0 | ⬜ |
| E5-4 | Alerts list/detail, Incidents list/detail screens | P0 | ⬜ |

## Epic E6 — Dashboard & ops (FR-DASH, FR-OPS)
| E6-1 | Dashboard aggregation APIs | P0 | ⬜ |
| E6-2 | Overview screen with time range, drill-down | P0 | ⬜ |
| E6-3 | Consumer lag + DLQ metrics; System Health screen | P1 | ⬜ |
| E6-4 | Grafana dashboard provisioning | P1 | 🟡 datasource provisioned, no dashboards |

## Epic E7 — AI Copilot (FR-AI-*)
| E7-1 | Provider interface + mock + OpenAI-compatible client with timeouts | P0 | ⬜ |
| E7-2 | Prompt builder: trusted instructions vs untrusted data; secret masking | P0 | ⬜ |
| E7-3 | Evidence validator (reject IDs not in context) | P0 | ⬜ |
| E7-4 | Alert/incident summary + report endpoints | P0 | ⬜ |
| E7-5 | Knowledge ingestion + pgvector retrieval | P1 | ⬜ |
| E7-6 | Copilot panel + page | P0 | ⬜ |

## Epic E8 — Quality & handover
| E8-1 | E2E (Playwright) for 5 demo scenarios | P0 | ⬜ |
| E8-2 | k6 ingestion load test + report template | P0 | 🟡 script + template |
| E8-3 | Threat model, runbook, ADRs | P0 | 🟡 threat model + ADRs |
