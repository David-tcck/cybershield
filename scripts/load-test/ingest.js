// k6 ingestion load test (PRD §13.4). Results are only valid with the run
// conditions recorded in docs/benchmark-report.md.
//
//   CS_TOKEN=csk_... k6 run -e RATE=1000 -e DURATION=2m scripts/load-test/ingest.js
//
// RATE is requests/second; with BATCH>1 events/second = RATE * BATCH.
import http from 'k6/http';
import { check } from 'k6';

const BASE = __ENV.CS_INGEST_URL || 'http://localhost:8081';
const TOKEN = __ENV.CS_TOKEN;
const RATE = Number(__ENV.RATE || 1000);
const BATCH = Number(__ENV.BATCH || 1);
const DURATION = __ENV.DURATION || '2m';

export const options = {
  scenarios: {
    ingest: {
      executor: 'constant-arrival-rate',
      rate: RATE,
      timeUnit: '1s',
      duration: DURATION,
      preAllocatedVUs: 100,
      maxVUs: 1000,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
  },
};

const types = ['auth.login.failure', 'auth.login.success', 'net.connection', 'access.denied'];

function event() {
  const ip = `10.${(Math.random() * 255) | 0}.${(Math.random() * 255) | 0}.${(Math.random() * 255) | 0}`;
  return {
    event_type: types[(Math.random() * types.length) | 0],
    occurred_at: new Date().toISOString(),
    src_ip: ip,
    dst_ip: '10.0.0.10',
    dst_port: (Math.random() * 1024) | 0,
    username: `user${(Math.random() * 500) | 0}`,
    message: 'k6 synthetic event',
  };
}

export function setup() {
  if (!TOKEN) throw new Error('Set CS_TOKEN to a data-source ingestion token');
}

export default function () {
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` };
  let res;
  if (BATCH > 1) {
    const events = Array.from({ length: BATCH }, event);
    res = http.post(`${BASE}/api/v1/ingest/events/batch`, JSON.stringify({ events }), { headers });
  } else {
    res = http.post(`${BASE}/api/v1/ingest/events`, JSON.stringify(event()), { headers });
  }
  check(res, { accepted: (r) => r.status === 202 });
}
