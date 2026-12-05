# CyberShield — Architecture

> Portfolio / educational reference implementation. No throughput or latency
> figure in this repo is a claim until it appears in `docs/benchmark-report.md`
> with the test conditions that produced it.

## 0. What runs today

The diagram and tables below describe the **target** distributed design. The
code that runs today is the all-in-one binary `cmd/cybershield`: the same
stages (ingestion → raw topic → processor → normalized topic → detection →
alerts) in one process, with `bus.Memory`, `store.Memory` and
`detection.MemoryWindows` standing in for Kafka, PostgreSQL/OpenSearch and
Redis. See ADR-0005 for why and for the adapter roadmap. Topic names, keys,
envelope, retry/DLQ policy and failure behaviour are implemented as written
here, in memory.

## 1. Context

```mermaid
flowchart LR
  subgraph Sources
    GEN[Synthetic event generator]
    EXT[External source / curl]
  end
  subgraph CyberShield
    ING[ingestion<br/>Go HTTP]
    K[(Kafka)]
    EP[event-processor<br/>Go consumer]
    DW[detection-worker<br/>Go consumer]
    API[api<br/>Go REST + AI/RAG]
    WEB[web<br/>React SPA]
    PG[(PostgreSQL + pgvector)]
    OS[(OpenSearch)]
    R[(Redis)]
    LLM[[LLM provider<br/>OpenAI-compatible / mock]]
  end
  GEN -->|source token| ING
  EXT -->|source token| ING
  ING -->|security-events-raw| K
  K --> EP
  EP -->|bulk index| OS
  EP -->|security-events-normalized| K
  K --> DW
  DW -->|windows, cooldown| R
  DW -->|upsert alert| PG
  DW -->|security-alerts| K
  EP -. poison .-> DLQ[(security-events-dlq)]
  WEB -->|cookie session| API
  API --> PG
  API --> OS
  API --> R
  API --> LLM
  ING --> R
```

## 2. Binaries (one Go module, `backend/`)

| Binary | Responsibility | Scales by |
|--------|---------------|-----------|
| `api` | Auth, RBAC, dashboard, events query, alerts, incidents, rules, data sources, audit, AI endpoints | Stateless; N replicas behind LB |
| `ingestion` | Source-token auth, validation, ID/timestamp assignment, rate limit, publish to `security-events-raw` | Stateless |
| `event-processor` | Consume raw → normalize/enrich → bulk index OpenSearch → publish normalized | Kafka partitions (consumer group `event-processor`) |
| `detection-worker` | Consume normalized → evaluate enabled rules → windows in Redis → alert upsert in PG | Kafka partitions (consumer group `detection-worker`) |

Ingestion is split from `api` so an ingestion flood cannot starve analyst-facing
endpoints (FR-DET-007, §7.1 "separate synchronous APIs from async processing").

## 3. Package layout (`backend/internal`)

```
internal/
  platform/      config, logging (slog JSON), httpserver (graceful shutdown,
                 timeouts, body limits, request ID), health, metrics
  domain/        pure types + rules: event, alert, incident, rule, user, audit
  auth/          sessions, password hashing, RBAC policy
  ingest/        validation, normalization, fingerprinting
  detection/     rule evaluators (threshold, distinct-count), window store
  store/         postgres repositories, opensearch client, redis
  ai/            provider interface, mock + openai-compatible, RAG, prompt builder,
                 evidence validator
  httpapi/       handlers, middleware, error envelope
```

Dependency rule: `domain` imports nothing internal; `httpapi` → services →
`domain`; `store` implements interfaces declared next to the services.

## 4. Event flow & envelope

Every Kafka message uses this envelope (JSON, `schema_version` for FR-NORM-005):

```json
{
  "schema_version": 1,
  "event_id": "01J…",          
  "source_id": "uuid",
  "received_at": "2026-12-04T10:00:00Z",
  "payload": { "...": "original or normalized event" }
}
```

Topics (local defaults; see ADR-003):

| Topic | Key | Partitions (local) | Retention (local) |
|-------|-----|-------------------|-------------------|
| `security-events-raw` | src_ip \| source_id | 6 | 24h |
| `security-events-normalized` | src_ip \| source_id | 6 | 24h |
| `security-detections` | rule_id:agg_value | 3 | 24h |
| `security-alerts` | alert fingerprint | 3 | 7d |
| `security-events-dlq` | original key | 1 | 7d |

Retry policy: 3 attempts with exponential backoff + jitter (100ms → 400ms →
1.6s), then DLQ with `error`, `attempts`, `failed_at` headers. Offsets are
committed **after** the batch is indexed (at-least-once).

## 5. Failure handling

| Failure | Behaviour |
|---------|-----------|
| Kafka down at ingestion | `503` + `Retry-After`; metric `ingest_publish_failures_total`; no silent drop |
| OpenSearch down | event-processor stops committing offsets, backs off; lag grows and is visible on System Health; data replays when OS returns |
| Redis down | ingestion rate limiter fails **open** with warning log; detection worker pauses (fails closed) to avoid incorrect window counts |
| Malformed event | normalization error recorded, event sent to DLQ, consumer continues |
| LLM timeout / 429 | `AI_PROVIDER_UNAVAILABLE` error envelope; UI shows retry; never blocks other APIs |

## 6. Security boundaries
See `threat-model.md`. Summary: user sessions only reach `api`; source tokens
only reach `ingestion`; AI context is assembled server-side from records the
caller is authorized to read; log text is wrapped as untrusted data in prompts.

## 7. Known scaling bottlenecks (documented, not solved in MVP)
- Username-keyed windows span partitions → Redis becomes the coordination point.
- Single-node OpenSearch is the first storage ceiling.
- Alert upsert contention on hot fingerprints → mitigated by cooldown keys in Redis before touching PG.
