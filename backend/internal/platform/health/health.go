// Package health implements /health (liveness) and /ready (readiness) endpoints.
package health

import (
	"context"
	"net"
	"net/http"
	"sort"
	"sync"
	"time"

	"github.com/cybershield/cybershield/backend/internal/platform/httpx"
)

// Check reports whether a dependency is usable.
type Check func(ctx context.Context) error

// Registry holds named readiness checks.
type Registry struct {
	service, version string
	timeout          time.Duration
	mu               sync.RWMutex
	checks           map[string]Check
	draining         bool
}

// New creates a registry.
func New(service, version string, timeout time.Duration) *Registry {
	return &Registry{service: service, version: version, timeout: timeout, checks: map[string]Check{}}
}

// Add registers a readiness check.
func (r *Registry) Add(name string, c Check) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.checks[name] = c
}

// SetDraining marks the service not-ready (used during graceful shutdown so
// load balancers stop routing before the server closes).
func (r *Registry) SetDraining() {
	r.mu.Lock()
	r.draining = true
	r.mu.Unlock()
}

type checkResult struct {
	Status string `json:"status"`
	Error  string `json:"error,omitempty"`
}

// Report is the JSON body of /health and /ready.
type Report struct {
	Status  string                 `json:"status"`
	Service string                 `json:"service"`
	Version string                 `json:"version"`
	Checks  map[string]checkResult `json:"checks,omitempty"`
}

// LiveHandler always returns 200 while the process can serve HTTP.
func (r *Registry) LiveHandler() http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		httpx.WriteJSON(w, http.StatusOK, Report{Status: "ok", Service: r.service, Version: r.version})
	}
}

// Evaluate runs all checks concurrently with the registry timeout.
func (r *Registry) Evaluate(ctx context.Context) Report {
	r.mu.RLock()
	names := make([]string, 0, len(r.checks))
	for n := range r.checks {
		names = append(names, n)
	}
	checks := r.checks
	draining := r.draining
	r.mu.RUnlock()
	sort.Strings(names)

	ctx, cancel := context.WithTimeout(ctx, r.timeout)
	defer cancel()

	results := make(map[string]checkResult, len(names))
	var mu sync.Mutex
	var wg sync.WaitGroup
	for _, n := range names {
		wg.Add(1)
		go func(name string, c Check) {
			defer wg.Done()
			res := checkResult{Status: "ok"}
			if err := c(ctx); err != nil {
				res = checkResult{Status: "down", Error: err.Error()}
			}
			mu.Lock()
			results[name] = res
			mu.Unlock()
		}(n, checks[n])
	}
	wg.Wait()

	status := "ok"
	for _, res := range results {
		if res.Status != "ok" {
			status = "down"
		}
	}
	if draining {
		status = "down"
		results["shutdown"] = checkResult{Status: "down", Error: "draining"}
	}
	return Report{Status: status, Service: r.service, Version: r.version, Checks: results}
}

// ReadyHandler returns 200 when every check passes, else 503.
func (r *Registry) ReadyHandler() http.HandlerFunc {
	return func(w http.ResponseWriter, req *http.Request) {
		rep := r.Evaluate(req.Context())
		code := http.StatusOK
		if rep.Status != "ok" {
			code = http.StatusServiceUnavailable
		}
		httpx.WriteJSON(w, code, rep)
	}
}

// TCPCheck returns a check that dials addr (useful before real clients are wired).
func TCPCheck(addr string) Check {
	return func(ctx context.Context) error {
		var d net.Dialer
		conn, err := d.DialContext(ctx, "tcp", addr)
		if err != nil {
			return err
		}
		return conn.Close()
	}
}
