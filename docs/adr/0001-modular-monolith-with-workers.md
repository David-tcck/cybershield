# ADR-0001: Modular monolith with dedicated workers

**Status:** Accepted · **Date:** 2026-12-04

## Context
PRD §7.3 lists seven logical services and allows either separate services or a
modular monolith. The project is built by one developer and must start with one
command locally.

## Decision
One Go module at `backend/` with four binaries under `backend/cmd/`:
`api`, `ingestion`, `event-processor`, `detection-worker`. AI/RAG and the
alert/incident domain are packages used by `api` (and the alert repository by
`detection-worker`). The synthetic generator is a fifth CLI under `cmd/`.

This deviates from the PRD's suggested `apps/api` + `services/*` folders: a
single module avoids duplicated `go.mod` files and lets shared domain code be
imported without publishing packages. The boundaries are kept as packages.

## Consequences
- + One build, one dependency graph, shared domain types, fast refactors.
- + Ingestion and workers still scale and fail independently.
- − A dependency upgrade affects all binaries at once.
- Extraction path: any `internal/<x>` used by only one binary can move to its own module.

## Update 2026-12-05
The four binaries are still skeletons. The runnable MVP is the fifth binary,
`cmd/cybershield`, which hosts all stages in one process on in-memory
adapters (ADR-0005). The package boundaries described above are in place.
