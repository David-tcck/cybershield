# CyberShield

Near-real-time security monitoring and threat detection platform —
**portfolio / educational reference implementation**. It is not a production
deployment, and no performance figure is claimed until it is measured in
[`docs/benchmark-report.md`](docs/benchmark-report.md).

Product requirements: [`docs/PRD.md`](docs/PRD.md).

## Status

| Phase | Scope | State |
|-------|-------|-------|
| 0 | Plan: assumptions, architecture, ERD, OpenAPI, backlog, ADRs, threat model | ✅ done |
| 1 | Foundation: monorepo, Go service skeletons, health/metrics/logging, Docker Compose, CI, web app shell | ✅ done (unit-tested; compose not yet run end to end) |
| 2 | Auth/RBAC, data sources, ingestion → Kafka → OpenSearch, event search | ⬜ next |
| 3–8 | Detection, alerts, incidents, frontend screens, AI Copilot, E2E, handover | ⬜ |

Details per story: [`docs/backlog.md`](docs/backlog.md).

## Architecture in one picture

```
sources ─▶ ingestion ─▶ Kafka ─▶ event-processor ─▶ OpenSearch
                          │
                          └────▶ detection-worker ─▶ Redis (windows) + PostgreSQL (alerts)
web (React) ─▶ api (Go) ─▶ PostgreSQL · OpenSearch · Redis · LLM provider (mock by default)
```

Full design: [`docs/architecture.md`](docs/architecture.md) ·
data model: [`docs/data-model.md`](docs/data-model.md) ·
API: [`packages/api-contracts/openapi.yaml`](packages/api-contracts/openapi.yaml) ·
decisions: [`docs/adr/`](docs/adr) ·
security: [`docs/threat-model.md`](docs/threat-model.md).

## Repository layout

```
backend/                 one Go module, four binaries (ADR-0001)
  cmd/api                analyst REST API + AI endpoints        :8080
  cmd/ingestion          source-token event intake → Kafka      :8081
  cmd/event-processor    normalize, index, DLQ                  :9101 (health/metrics)
  cmd/detection-worker   rule evaluation, alert upsert          :9102 (health/metrics)
  internal/              platform (config, logging, httpx, health, metrics, app),
                         domain, auth (RBAC), ingest (validation/normalization)
web/                     React + TypeScript + Vite + Tailwind SPA
packages/api-contracts/  OpenAPI 3.1 contract
deployments/             Dockerfiles, docker-compose, Kafka topics, Prometheus, Grafana
docs/                    PRD, architecture, data model, ADRs, threat model, reports
scripts/load-test/       k6 ingestion test
```

## Prerequisites

- Docker Desktop (allocate ≥ 6 GB RAM: Kafka + OpenSearch are memory-hungry)
- Go 1.24+ and Node 22+ for running services/tests on the host
- `make`

## Run everything

```bash
make env     # creates .env from .env.example — change the placeholder passwords
make up      # builds and starts the full stack
```

| URL | What |
|-----|------|
| http://localhost:8088 | Web console |
| http://localhost:8080/health · /ready · /metrics | API |
| http://localhost:8081/health | Ingestion |
| http://localhost:9090 | Prometheus |
| http://localhost:3000 | Grafana (admin / value from `.env`) |

All ports bind to `127.0.0.1` only.

## Develop on the host

```bash
make deps-up          # Postgres, Redis, Kafka (+topics), OpenSearch in Docker
cp .env.example .env  # then point URLs at localhost: POSTGRES_URL=...@localhost:5432/...,
                      # REDIS_ADDR=localhost:6379, KAFKA_BROKERS=localhost:29092,
                      # OPENSEARCH_URL=http://localhost:9200
make be-run-api       # or be-run-ingestion, be-run-event-processor, be-run-detection-worker
make web-install && make web-dev   # http://localhost:5173, proxies /api to :8080
```

## Test

```bash
make test    # Go tests (-race) + Vitest
make lint    # gofmt, go vet, ESLint, tsc
make ci      # everything CI runs (except Docker image builds)
```

## Demo accounts

Seeded accounts arrive with Phase 2 (auth). They will be listed here and are
**local-only credentials** — never reuse them anywhere else.

## Known limitations (current)

- `/api/v1/*` returns `401` for every route until auth is implemented.
- Worker binaries start, expose health/metrics, and idle; Kafka consumers arrive in Phases 2–3.
- `/ready` uses TCP dial checks; they are replaced by real client pings when clients are wired.
- Single-tenant; local compose disables OpenSearch security.
