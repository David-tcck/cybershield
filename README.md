# CyberShield

Near-real-time security monitoring and threat detection platform —
**portfolio / educational reference implementation**. It is not a production
deployment, it processes synthetic data, and the only performance figures are
the measured ones in [`docs/benchmark-report.md`](docs/benchmark-report.md).

Requirements: [`docs/PRD.md`](docs/PRD.md).

## What works today

The functional MVP runs as **one Go process with in-memory storage**:

- Sign-in with three roles (admin / analyst / viewer), server-side RBAC, CSRF, login throttling
- Data sources with one-time ingestion tokens; single and batch ingestion with validation, rate limits and de-duplication
- Event pipeline (ingest → normalize → index → detect) on an in-memory bus with partitions, retries and a dead-letter queue
- Four configurable, explainable detection rules: brute-force login, port scan, traffic spike, repeated access denied — plus a rule editor with a test panel
- Alerts (assign, status workflow, notes, history) and incidents (link alerts, timeline, notes, Markdown report)
- Event Explorer, Overview dashboard with drill-down, Audit Logs, System Health, Settings (users, AI toggles)
- AI Security Copilot: summaries, chat and incident reports with evidence references, prompt-injection containment, secret masking and a deterministic mock provider (default) or any OpenAI-compatible endpoint
- Prometheus metrics, structured logs, health/readiness endpoints

## What is **not** built yet (read this before presenting the project)

| PRD item | Current state |
|----------|---------------|
| Kafka, PostgreSQL, Redis, OpenSearch, pgvector | **Not used.** In-memory adapters behind the same interfaces; data is lost on restart. See [ADR-0005](docs/adr/0005-ports-and-in-memory-adapters.md). |
| Separate `api` / `ingestion` / `event-processor` / `detection-worker` services | Skeleton binaries only; everything runs in `cmd/cybershield`. |
| Docker Compose stack | Files exist and pass `docker compose config`, but were **never built or run**. |
| RAG with embeddings | Lexical retrieval over five embedded playbooks. |
| Argon2id | PBKDF2-HMAC-SHA256 (600k iterations) from the Go standard library. |
| Real LLM provider | Client implemented and tested against a fake server; never called against a real provider. |

Full story-level status: [`docs/backlog.md`](docs/backlog.md) · tests run: [`docs/test-report.md`](docs/test-report.md).

## Run it (no Docker needed)

Prerequisites: Go 1.24+, Node 22+, `make`.

```bash
make run          # builds the console and serves everything on http://localhost:8080
make demo-data    # in a second terminal: sends the synthetic attack scenarios
```

Without `make`, the same thing is:

```bash
cd web && npm ci && npm run build
cd ../backend && WEB_DIR=../web/dist go run ./cmd/cybershield      # terminal 1
cd backend && go run ./cmd/generator -scenario all                 # terminal 2
```

Open http://localhost:8080 and sign in:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@cybershield.local` | `admin-demo-local-1` |
| Analyst | `analyst@cybershield.local` | `analyst-demo-local-1` |
| Viewer | `viewer@cybershield.local` | `viewer-demo-local-1` |

> **Local-only credentials.** They are seeded only when `APP_ENV=local`
> (or `SEED_DEMO=true`). Never expose an instance seeded with them.

Then: Alerts → open *Brute-force Login* → assign, investigate, **Summarize**
with the Copilot, **Create incident**, **Draft report**. As admin, look at
Audit Logs and System Health.

Send your own event (create a data source in the console to get a token):

```bash
curl -X POST http://localhost:8080/api/v1/ingest/events \
  -H "Authorization: Bearer csk_..." -H "Content-Type: application/json" \
  -d '{"event_type":"auth.login.failure","src_ip":"203.0.113.10","username":"root"}'
```

To use a real model instead of the mock: set `AI_PROVIDER=openai`,
`AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY` (see `.env.example`). Event messages
are sent to that provider after secret masking — use synthetic data only.

## Develop

```bash
make run        # backend + built console on :8080
make web-dev    # optional: Vite dev server with hot reload on :5173 (proxies /api to :8080)
make test       # Go tests (-race) + Vitest
make lint       # gofmt, go vet, ESLint, tsc
make e2e        # Playwright against the real binary (first: cd web && npx playwright install chromium)
```

## Repository layout

```
backend/                  one Go module, standard library only
  cmd/cybershield         all-in-one binary (API + ingestion + processor + detection)
  cmd/generator           synthetic telemetry (6 scenarios)
  cmd/loadgen             ingestion load generator
  cmd/{api,ingestion,event-processor,detection-worker}   skeletons for the distributed mode
  internal/
    platform/             config, logging, httpx, health, metrics, app lifecycle
    domain/               severities, alert/incident state machines
    auth/                 RBAC policy, password hashing, tokens, rate limiter
    ingest/               validation and normalization
    detection/            rules, evaluators, sliding windows
    bus/                  event-bus port + in-memory implementation
    pipeline/             ingestion → processing → detection → alert upsert
    store/                models + in-memory store
    ai/                   providers, prompt building, masking, validation, playbooks
    httpapi/              /api/v1 handlers, authn/authz, audit
web/                      React + TypeScript + Vite + Tailwind console; e2e/ holds Playwright tests
packages/api-contracts/   OpenAPI 3.1 contract
deployments/              Dockerfile, compose files, Prometheus, Grafana (unverified)
docs/                     PRD, architecture, data model, ADRs, threat model, runbook, reports
scripts/load-test/        k6 script
```

Deviation from the PRD's suggested tree (`apps/`, `services/`, `tests/e2e`):
one Go module under `backend/` (ADR-0001) and E2E tests inside `web/e2e` so
they share the console's toolchain.

## Documentation

[Architecture](docs/architecture.md) · [Data model / ERD](docs/data-model.md) ·
[API contract](packages/api-contracts/openapi.yaml) · [Assumptions](docs/assumptions.md) ·
[ADRs](docs/adr) · [Threat model](docs/threat-model.md) · [Runbook](docs/runbook.md) ·
[Test report](docs/test-report.md) · [Benchmark report](docs/benchmark-report.md) · [Backlog](docs/backlog.md)

## Roadmap (next)

1. PostgreSQL store + migrations, then Kafka bus, Redis windows, OpenSearch index (ADR-0005 order), and wire the four service binaries.
2. Verify Docker image and compose; add Grafana dashboards.
3. Embedding-based retrieval (pgvector); conversation history UI.
4. Accessibility audit, light theme and mobile review, screenshots.
