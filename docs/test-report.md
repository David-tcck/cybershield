# Test Report

Run on 2026-12-04 (UTC), Linux x86-64, Go 1.24.7, Node 22, Chrome (system) for E2E.

| Suite | Command | Result |
|-------|---------|--------|
| Go unit + integration (race detector) | `make be-test` | 9 packages, all pass |
| gofmt / go vet | `make be-lint` | clean |
| Web unit/component (Vitest + Testing Library) | `make web-test` | 15 tests, all pass |
| TypeScript / ESLint | `make web-lint` | clean |
| Web production build | `make web-build` | succeeds |
| End-to-end (Playwright, real binary + real UI, mock AI) | `make e2e` | 8 tests, all pass |
| `npm audit --omit=dev --audit-level=high` | — | 0 vulnerabilities at install time |

## What the tests cover

**Go**
- `ingest`: validation of every field, UTC conversion, IPv4-mapped addresses, unknown-field preservation, source ID from token only, fingerprints.
- `detection`: threshold and distinct-count windows, out-of-window events, duplicate delivery, key isolation, conditions (eq/neq/in/contains/cidr), validation, plain-language explanation, cooldown.
- `bus`: per-key ordering across partitions, retry then DLQ, permanent errors, handler panic isolation, backpressure.
- `store`: idempotent indexing, bounded retention, stable pagination.
- `auth`: RBAC matrix for all roles/permissions, PBKDF2 hashing, token generation, rate limiter.
- `httpapi` (full stack over HTTP): 401/403 consistency, CSRF, logout, login rate limit + audit without secrets, PRD §13.3 flow (ingest → search → alert → assign → status → note → incident → timeline → AI summary → report → audit → dashboard), ingestion auth/validation/idempotency/partial batches/token revoke+rotate, poison message to DLQ, rule lifecycle (invalid rejected, disable stops alerts, versioning, test endpoint creates nothing), port scan / traffic spike / access denied detections, false-positive review with cooldown, AI prompt-injection containment, fabricated evidence removal, secret masking, provider failure, kill switch, viewer toggle, conversation privacy, user admin and immediate session revocation.
- `platform/app`: health/readiness, timeouts of slow checks, error envelope, request ID sanitisation, panic recovery without leaks, body limit, metrics exposition, graceful shutdown.

**Web**
- Sign-in validation and error states; permission-based navigation; error state with retry that keeps filters; empty states; alert detail explanation and confirmation flow; viewer sees no mutating controls; raw payload and AI text rendered as text only; evidence links.

**E2E (PRD §15 demo scenarios)**
1. Brute-force: events visible → alert with 15 evidence events → assign → investigate → AI summary → note → incident → audit entries.
2. Port scan: alert shows source, distinct-port rule, window, evidence.
3. Traffic spike: dashboard top-source click applies filter; alert fired.
4. False positive: confirmation, audit, rule still v1.
5. AI incident report: timeline, hypotheses labelled, no action taken.
Plus: wrong credentials, read-only viewer, data-source token shown once.

## Not covered / known gaps
- No test runs against PostgreSQL, Kafka, Redis or OpenSearch (adapters not implemented; ADR-0005).
- Docker images and compose files were validated for syntax only; **they have not been built or run**.
- GitHub Actions workflow has not executed on GitHub.
- No automated accessibility audit (axe) and no screen-reader pass; keyboard access and labels were built in and partially asserted through role-based queries.
- Light theme and narrow/mobile layouts were not visually reviewed.
- Rule precision/recall on a labeled dataset is not evaluated.
