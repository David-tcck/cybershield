# Benchmark Report

Only measured values appear here. Every run is a **single 30-second run** on a
small shared VM with the load generator on the same machine; treat the numbers
as a baseline for this configuration, not as a capacity claim.

## Run conditions (all runs)

| Field | Value |
|-------|-------|
| Date | 2026-12-04 (UTC) |
| Build | working tree after commit `5b1adac` + Phase 2–7 changes (all-in-one binary) |
| Mode | `cmd/cybershield`, **in-memory store and bus** — no Kafka, PostgreSQL, Redis or OpenSearch (ADR-0005) |
| Hardware | 2 vCPU Intel Xeon @ 2.30 GHz, 7 GB RAM, Linux VM; load generator ran on the same 2 vCPUs |
| Go | 1.24.7 |
| Bus | 6 partitions, 20,000-message buffer per partition |
| Config | `INGEST_RATE_PER_SOURCE=50000`, `EVENT_RETENTION_MAX=200000` (default), 4 seeded rules enabled, mock AI |
| Load tool | `backend/cmd/loadgen`, open loop, one data source, 5,000 distinct source IPs |
| Event size | ≈ 215 bytes of JSON per event |
| Duration | 30 s per run |

## Results

| Target EPS | Batch | Achieved EPS (accepted) | HTTP latency p50 / p95 / p99 | HTTP errors | Lag at end (processor / detection) | DLQ | Processing failures | RSS after run |
|-----------:|------:|------------------------:|------------------------------|------------:|------------------------------------|----:|--------------------:|--------------:|
| 1,000 | 100 | 1,000 | 1.9 ms / 4.1 ms / 6.6 ms | 0 | 0 / 0 | 0 | 0 | 109 MB |
| 5,000 | 500 | 4,997 | 7.6 ms / 13.5 ms / 21.9 ms | 0 | 330 / 0 | 0 | 0 | 444 MB |
| 10,000 | 500 | 9,997 | 7.7 ms / 17.0 ms / 22.1 ms | 0 | 0 / 10 | 0 | 0 | 831 MB |

HTTP latency is per **batch request** as seen by the client.

### Ingest → alert delay
From `cybershield_ingest_to_alert_seconds` (event received → alert created),
read from histogram buckets, so values are upper bounds of the bucket:

| Run | Alerts created | ≤ 10 ms | ≤ 25 ms | ≤ 50 ms | ≤ 100 ms | ≤ 250 ms |
|-----|---------------:|--------:|--------:|--------:|---------:|---------:|
| 5,000 EPS | 418 | 80.9% | 98.1% | 100% | 100% | 100% |
| 10,000 EPS | 3,821 | 53.1% | 87.4% | 95.3% | 98.0% | 100% |

At 1,000 EPS the load pattern produced no alerts in 30 s, so there is no
measurement for that run. In a separate 1,000 EPS run followed by the
brute-force scenario, the single alert was created 0.6 ms after its last event
was received (one sample).

### Event search
One `GET /api/v1/events?src_ip=…&page_size=50` right after each run:
2.9 ms (30 K events stored), 6.9 ms (150 K), 12.6 ms (200 K retained). Single
samples; the in-memory search is a linear scan.

## Observations
- **A real bottleneck was found and fixed during this exercise.** The first
  10 K run left 95,186 messages of event-processor lag one second after the
  load ended: once the store passed its retention cap it copied the whole
  event list on every insert. Eviction is now done in 10% chunks; the rerun
  (table above) ended with zero lag.
- The alerts in the 5 K and 10 K runs are an artifact of the load shape
  (every fifth event is a failed login, so each source IP eventually crosses
  the brute-force threshold). They are useful for latency measurement, not
  as a detection-quality result.
- Memory grows with retained events (≈ 200 K events ≈ 0.8 GB RSS including
  windows and Go heap overhead); raw payloads are stored per event.

## Not measured
- Anything with Kafka, PostgreSQL, Redis or OpenSearch — those adapters do not exist yet.
- Runs longer than 30 s, repeated runs, or load from a separate machine.
- Detection precision/recall on labeled data (only scenario tests exist).
- 200 K EPS: stretch research target in the PRD; not attempted.

## How to reproduce
```bash
make run                      # terminal 1 (set INGEST_RATE_PER_SOURCE=50000)
# create a data source in the UI or with cmd/generator, then:
cd backend && go run ./cmd/loadgen -token csk_... -eps 10000 -batch 500 -duration 30s
curl -s localhost:8080/metrics | grep ingest_to_alert
```
`scripts/load-test/ingest.js` is the equivalent k6 script (not run for this report).
