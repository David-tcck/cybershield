#!/usr/bin/env bash
# Creates CyberShield topics (idempotent). See docs/architecture.md §4.
set -euo pipefail
BS=${BOOTSTRAP:-kafka:9092}
K=/opt/kafka/bin/kafka-topics.sh

create() { # name partitions retention_ms
  $K --bootstrap-server "$BS" --create --if-not-exists \
     --topic "$1" --partitions "$2" --replication-factor 1 \
     --config retention.ms="$3"
}

DAY=86400000
create security-events-raw         6 $DAY
create security-events-normalized  6 $DAY
create security-detections         3 $DAY
create security-alerts             3 $((7*DAY))
create security-events-dlq         1 $((7*DAY))

$K --bootstrap-server "$BS" --list
