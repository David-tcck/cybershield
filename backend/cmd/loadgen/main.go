// Command loadgen is a small open-loop load generator for the ingestion API
// (an alternative to scripts/load-test/ingest.js when k6 is not installed).
// It sends batches at a fixed rate and reports achieved throughput, HTTP
// latency percentiles and error counts. Record results in docs/benchmark-report.md
// together with the hardware and configuration used.
//
//	go run ./cmd/loadgen -token csk_... -eps 1000 -batch 100 -duration 30s
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"math/rand/v2"
	"net/http"
	"os"
	"sort"
	"sync"
	"sync/atomic"
	"time"
)

func main() {
	api := flag.String("api", "http://localhost:8080", "base URL")
	token := flag.String("token", os.Getenv("CS_TOKEN"), "ingestion token (or CS_TOKEN)")
	eps := flag.Int("eps", 1000, "target events per second")
	batch := flag.Int("batch", 100, "events per request (1 uses the single-event endpoint)")
	dur := flag.Duration("duration", 30*time.Second, "test duration")
	ips := flag.Int("ips", 5000, "number of distinct source IPs")
	flag.Parse()
	if *token == "" || *eps < 1 || *batch < 1 || *batch > 1000 {
		fmt.Fprintln(os.Stderr, "usage: loadgen -token csk_... [-eps N] [-batch 1..1000] [-duration 30s]")
		os.Exit(2)
	}
	types := []string{"auth.login.success", "auth.login.failure", "net.connection", "net.connection", "access.denied"}
	var seq atomic.Int64
	mk := func() map[string]any {
		n := seq.Add(1)
		ip := rand.IntN(*ips)
		return map[string]any{"event_type": types[n%int64(len(types))], "occurred_at": time.Now().UTC().Format(time.RFC3339Nano),
			"src_ip": fmt.Sprintf("10.%d.%d.%d", ip>>16&255, ip>>8&255, ip&255), "dst_ip": "10.200.0.10", "dst_port": 443,
			"username": fmt.Sprintf("user%d", rand.IntN(100000)), "message": "loadgen synthetic event", "seq": n}
	}
	client := &http.Client{Timeout: 10 * time.Second, Transport: &http.Transport{MaxIdleConnsPerHost: 256}}
	var (
		mu                        sync.Mutex
		lat                       []time.Duration
		sent, accepted, httpErrs  atomic.Int64
		status429, status503, rej atomic.Int64
		wg                        sync.WaitGroup
	)
	interval := time.Duration(float64(time.Second) * float64(*batch) / float64(*eps))
	tick := time.NewTicker(interval)
	defer tick.Stop()
	start := time.Now()
	sem := make(chan struct{}, 512)
	for time.Since(start) < *dur {
		<-tick.C
		sem <- struct{}{}
		wg.Add(1)
		go func() {
			defer func() { <-sem; wg.Done() }()
			var body []byte
			path := "/api/v1/ingest/events"
			if *batch == 1 {
				body, _ = json.Marshal(mk())
			} else {
				evs := make([]map[string]any, *batch)
				for i := range evs {
					evs[i] = mk()
				}
				body, _ = json.Marshal(map[string]any{"events": evs})
				path += "/batch"
			}
			req, _ := http.NewRequest("POST", *api+path, bytes.NewReader(body))
			req.Header.Set("Authorization", "Bearer "+*token)
			req.Header.Set("Content-Type", "application/json")
			t := time.Now()
			resp, err := client.Do(req)
			d := time.Since(t)
			sent.Add(int64(*batch))
			if err != nil {
				httpErrs.Add(1)
				return
			}
			raw, _ := io.ReadAll(resp.Body)
			resp.Body.Close()
			mu.Lock()
			lat = append(lat, d)
			mu.Unlock()
			switch resp.StatusCode {
			case 202:
				if *batch == 1 {
					accepted.Add(1)
				} else {
					var r struct{ Accepted, Rejected int64 }
					_ = json.Unmarshal(raw, &r)
					accepted.Add(r.Accepted)
					rej.Add(r.Rejected)
				}
			case 429:
				status429.Add(1)
			case 503:
				status503.Add(1)
			default:
				httpErrs.Add(1)
			}
		}()
	}
	wg.Wait()
	elapsed := time.Since(start)
	sort.Slice(lat, func(i, j int) bool { return lat[i] < lat[j] })
	pct := func(p float64) time.Duration {
		if len(lat) == 0 {
			return 0
		}
		return lat[min(len(lat)-1, int(float64(len(lat))*p))]
	}
	fmt.Printf("target_eps=%d batch=%d duration=%s requests=%d\n", *eps, *batch, elapsed.Round(time.Millisecond), len(lat))
	fmt.Printf("events_sent=%d events_accepted=%d achieved_eps=%.0f\n", sent.Load(), accepted.Load(), float64(accepted.Load())/elapsed.Seconds())
	fmt.Printf("http_latency p50=%s p95=%s p99=%s max=%s\n", pct(.50), pct(.95), pct(.99), pct(1))
	fmt.Printf("errors transport_or_other=%d http_429=%d http_503=%d events_rejected=%d\n", httpErrs.Load(), status429.Load(), status503.Load(), rej.Load())
}
