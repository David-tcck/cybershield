# Runbook (all-in-one mode)

## Start / stop
```bash
make run          # builds the console, starts cybershield on :8080 (Ctrl-C stops; shutdown is graceful)
make demo-data    # sends the six synthetic scenarios
```
State is in memory: a restart clears users' sessions, events, alerts, incidents
and audit logs, then reseeds demo users and rules (when `SEED_DEMO=true`).

## Health
| Check | Meaning |
|-------|---------|
| `GET /health` | process is serving |
| `GET /ready` | 200 when ready; 503 while shutting down |
| `GET /metrics` | Prometheus text format |
| Console → System Health | lag per consumer group, DLQ, counters |

## Symptoms
| Symptom | Likely cause | Action |
|---------|--------------|--------|
| Ingestion returns 503 `SERVICE_UNAVAILABLE` | a bus partition buffer is full (consumers slower than intake) | check lag on System Health; reduce rate or raise `BUS_PARTITION_BUFFER`; sources should retry after `Retry-After` |
| Ingestion returns 429 | per-source limit (`INGEST_RATE_PER_SOURCE`, events/s) | raise the limit or batch less aggressively |
| Dead-letter count > 0 | a message failed 3 attempts or was undecodable | search logs for `stage` in `cybershield_events_failed_total`; DLQ content is kept in memory (max 1,000) |
| Events missing from search | retention cap (`EVENT_RETENTION_MAX`, default 200,000) evicts oldest | raise the cap (memory grows ≈ 4 KB/event) |
| No alert although events arrived | rule disabled, threshold not reached inside the window, or cooldown active after a previous alert | Detection Rules → open rule → “Test against sample events” |
| Sign-in returns 429 | 5 failures for the same email + IP within 15 minutes | wait, or restart in local demo |
| AI returns 503 `AI_PROVIDER_UNAVAILABLE` | provider timeout/429/5xx | everything else keeps working; check `AI_BASE_URL`, key, `AI_TIMEOUT` |
| AI returns 503 `AI_DISABLED` | kill switch | Settings → Enable AI features |

## Configuration (environment)
See `.env.example`. Secrets (`AI_API_KEY`) are read from the environment only,
never logged and never returned by any API.
