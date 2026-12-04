# ADR-0003: Kafka partition key = source IP

**Status:** Accepted · **Date:** 2026-12-04

## Context
Three of four MVP rules aggregate by source IP (brute-force by IP, port scan,
traffic spike). The detection worker keeps sliding windows per aggregation key.
If events for one IP land on several partitions, several consumers update the
same window concurrently.

## Decision
Key `security-events-raw` and `security-events-normalized` by `src_ip`;
fall back to `source_id` when an event has no source IP.

## Consequences
- + Per-IP ordering; per-IP windows touched by one consumer at a time.
- + Windows can still live in Redis so a rebalance doesn't lose state.
- − Hot IPs (e.g. a DDoS source) create hot partitions. Acceptable for MVP; mitigation later: key salting for spike-only rules.
- − Username-keyed rules (brute-force by username, access denied by user) cross partitions; they rely on Redis atomic operations (`ZADD` + `ZREMRANGEBYSCORE` + `ZCARD` in a Lua script), which are correct but not ordered.
