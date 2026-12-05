# Backlog

Status: ✅ done (code + automated tests) · 🟡 partial · ⬜ not started.
"Done" means done **in all-in-one / in-memory mode** (ADR-0005) unless stated.

## Epic E0 — Foundation
| ID | Story | Status |
|----|-------|--------|
| E0-1 | Monorepo, Makefile, `.env.example`, `.gitignore` | ✅ |
| E0-2 | Config from env, JSON logging with secret redaction | ✅ |
| E0-3 | HTTP server: timeouts, body limit, request ID, panic recovery, graceful shutdown | ✅ |
| E0-4 | `/health`, `/ready`, `/metrics` | ✅ |
| E0-5 | Consistent JSON error envelope | ✅ |
| E0-6 | Docker: all-in-one image + compose with Prometheus/Grafana | 🟡 written, syntax-checked, **never built or run** |
| E0-7 | GitHub Actions CI | 🟡 written, not yet executed on GitHub |
| E0-8 | Web app shell, design tokens, permission-based navigation | ✅ |

## Epic E1 — Auth & RBAC (FR-AUTH)
| E1-1 | Seeded demo users (local only) | ✅ |
| E1-2 | Login/logout/me, server-side sessions, CSRF | ✅ |
| E1-3 | Login rate limit + audited failures | ✅ |
| E1-4 | RBAC enforced on every route, 401/403 tests | ✅ |
| E1-5 | Admin user management (create, role, deactivate/reactivate) | ✅ |
| E1-6 | Sign-in screen with all states | ✅ |
| E1-7 | Password change / reset | ⬜ |
| E1-8 | Argon2id hashing | ⬜ blocked on third-party modules (PBKDF2 used) |

## Epic E2 — Data sources & ingestion (FR-ING)
| E2-1 | Token generate / hash / rotate / revoke; shown once | ✅ |
| E2-2 | Validation + normalization | ✅ |
| E2-3 | Single + batch endpoints, partial acceptance | ✅ |
| E2-4 | Per-source rate limit; idempotency by event_id / fingerprint (10-minute window) | ✅ |
| E2-5 | Data Sources screen with curl example | ✅ |
| E2-6 | Synthetic event generator (6 scenarios) | ✅ |
| E2-7 | Publish to **Kafka** | ⬜ in-memory bus today |

## Epic E3 — Event processing & search (FR-NORM, FR-EVT)
| E3-1 | Processor: normalize, index idempotently, retries, DLQ | ✅ |
| E3-2 | **OpenSearch** index template + daily indices | ⬜ in-memory index today |
| E3-3 | Search API: all filters, stable pagination, sorting | ✅ |
| E3-4 | Event Explorer + detail drawer (raw payload as text, related records) | ✅ |
| E3-5 | Saved searches (FR-EVT-004) | ⬜ later iteration |
| E3-6 | "Use in investigation" directly from an event | ⬜ (events reach incidents through alerts) |

## Epic E4 — Detection (FR-DET)
| E4-1 | Rule schema, validation, plain-language explanation | ✅ |
| E4-2 | Threshold + distinct-count evaluators | ✅ |
| E4-3 | Cooldown + fingerprint dedup | ✅ |
| E4-4 | Detection worker → alert upsert, rule failure isolation | ✅ |
| E4-5 | Four seeded rules | ✅ |
| E4-6 | Rule test (saved or draft) + Detection Rules screen | ✅ |
| E4-7 | Rule versions stored and audited | ✅ (no version-history UI) |
| E4-8 | **Redis** window store | ⬜ in-memory windows today |

## Epic E5 — Alerts, incidents, audit (FR-ALERT, FR-INC, FR-AUD)
| E5-1 | Alerts API + list/detail screens | ✅ |
| E5-2 | Incidents API + list/detail screens, timeline | ✅ |
| E5-3 | Append-only audit + Audit Logs screen | ✅ |
| E5-4 | Bulk alert actions | ⬜ deferred (PRD allows) |
| E5-5 | **PostgreSQL** persistence + migrations | ⬜ |

## Epic E6 — Dashboard & ops (FR-DASH, FR-OPS)
| E6-1 | Dashboard APIs | ✅ |
| E6-2 | Overview with presets, custom range, auto-refresh, drill-down | ✅ |
| E6-3 | Lag/DLQ/counters + System Health screen | ✅ |
| E6-4 | Grafana dashboards | 🟡 datasource provisioned, no dashboards |
| E6-5 | API latency on System Health | 🟡 exposed in `/metrics` only |
| E6-6 | Notifications bell, global search (PRD §6.2 header) | ⬜ |

## Epic E7 — AI Copilot (FR-AI)
| E7-1 | Provider interface, mock, OpenAI-compatible client | ✅ (real provider tested against a fake server only) |
| E7-2 | Trusted/untrusted prompt separation, secret masking | ✅ |
| E7-3 | Evidence validation | ✅ |
| E7-4 | Alert/incident summary, report, chat endpoints | ✅ |
| E7-5 | Knowledge retrieval | 🟡 lexical over 5 embedded playbooks; no embeddings/pgvector |
| E7-6 | Copilot panel + page, copy, use as note, clear | ✅ |
| E7-7 | Conversation history view, retention policy | 🟡 stored and deletable; no history UI, no automatic expiry |

## Epic E8 — Quality & handover
| E8-1 | Playwright E2E for the five demo scenarios | ✅ |
| E8-2 | Load test tooling + measured report | ✅ in-memory mode only |
| E8-3 | Threat model, runbook, ADRs, test report | ✅ |
| E8-4 | Screenshots of key screens | ⬜ |
| E8-5 | Accessibility audit (axe, screen reader), light theme and mobile review | ⬜ |
| E8-6 | Detection quality on labeled data | ⬜ |
