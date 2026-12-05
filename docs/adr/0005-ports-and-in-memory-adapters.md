# ADR-0005: Ports with in-memory adapters first; PBKDF2 from the standard library

**Status:** Accepted · **Date:** 2026-12-05

## Context
The MVP was built in an environment where third-party Go modules could not be
downloaded and verified (the Go checksum database was unreachable, and
verification was deliberately not disabled) and where Docker was unavailable.
PostgreSQL, Kafka, Redis and OpenSearch clients are all third-party modules.

## Decision
1. The whole backend is written against the Go standard library only
   (`go.mod` has no dependencies).
2. Infrastructure sits behind small ports:
   - `bus.Bus` — publish/subscribe with keyed partitions, consumer groups,
     bounded retries and a DLQ. Implemented by `bus.Memory`.
   - `detection.WindowStore` — sliding windows and cooldowns. Implemented by
     `detection.MemoryWindows`.
   - `store.Memory` — users, sessions, sources, rules, alerts, incidents,
     notes, audit, events, AI conversations. Handlers use the concrete type
     today; extract an interface when the second implementation is written
     (consumer-side interfaces are idiomatic Go and the method set is the contract).
   - `ai.Provider` — `Mock` and `OpenAI` (OpenAI-compatible HTTP).
3. `cmd/cybershield` is an **all-in-one binary** (API + ingestion + processor
   + detection in one process) using the in-memory adapters. It is the
   supported way to run the MVP today: one command, no Docker.
4. Passwords use **PBKDF2-HMAC-SHA256, 600,000 iterations** (`crypto/pbkdf2`,
   Go 1.24) instead of Argon2id, which lives in `golang.org/x/crypto`. The
   hash string embeds algorithm and iteration count, so Argon2id can be added
   later and hashes upgraded at next login.
5. Knowledge retrieval is lexical (term overlap) over embedded playbooks
   instead of pgvector embeddings.

## Consequences
- + Every line is compiled, unit-tested and exercised end to end.
- + The demo starts in about a second and needs no infrastructure.
- − **Data is lost on restart; one process only.** The PRD's Kafka,
  PostgreSQL, Redis and OpenSearch are *not* used at runtime yet.
- − `cmd/api`, `cmd/ingestion`, `cmd/event-processor`, `cmd/detection-worker`
  remain skeletons until the adapters exist.

## Follow-up (in order)
1. `store/postgres` (pgx) + migrations from `docs/data-model.md`; pgvector knowledge index.
2. `bus/kafka` (franz-go) honouring ADR-0003 keys, retry and DLQ topics.
3. `detection` Redis `WindowStore` (sorted sets + Lua) and Redis rate limiters.
4. `store/opensearch` event index and search.
5. Wire the four binaries; keep the all-in-one binary for demos and tests.
