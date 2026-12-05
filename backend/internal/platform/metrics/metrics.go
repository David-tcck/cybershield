// Package metrics is a small, dependency-free Prometheus text-format registry
// (counters and histograms with labels). It can be replaced by
// prometheus/client_golang later without changing call sites much.
package metrics

import (
	"fmt"
	"io"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Registry holds metric families.
type Registry struct {
	mu       sync.Mutex
	families map[string]family
	order    []string
}

type family interface {
	write(w io.Writer)
}

// NewRegistry creates an empty registry.
func NewRegistry() *Registry { return &Registry{families: map[string]family{}} }

func (r *Registry) register(name string, f family) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if _, dup := r.families[name]; dup {
		panic("metrics: duplicate metric " + name)
	}
	r.families[name] = f
	r.order = append(r.order, name)
}

// Handler serves the text exposition format.
func (r *Registry) Handler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
		r.Write(w)
	})
}

// Write writes all families in registration order.
func (r *Registry) Write(w io.Writer) {
	r.mu.Lock()
	names := append([]string(nil), r.order...)
	fams := r.families
	r.mu.Unlock()
	for _, n := range names {
		fams[n].write(w)
	}
}

func labelKey(vals []string) string { return strings.Join(vals, "\xff") }

func fmtLabels(names, vals []string, extra ...string) string {
	if len(names) == 0 && len(extra) == 0 {
		return ""
	}
	parts := make([]string, 0, len(names)+1)
	for i, n := range names {
		parts = append(parts, n+"="+strconv.Quote(vals[i]))
	}
	for i := 0; i+1 < len(extra); i += 2 {
		parts = append(parts, extra[i]+"="+strconv.Quote(extra[i+1]))
	}
	return "{" + strings.Join(parts, ",") + "}"
}

// Counter is a monotonically increasing labelled counter.
type Counter struct {
	name, help string
	labels     []string
	mu         sync.Mutex
	vals       map[string]float64
	lv         map[string][]string
}

// NewCounter registers a counter.
func (r *Registry) NewCounter(name, help string, labels ...string) *Counter {
	c := &Counter{name: name, help: help, labels: labels, vals: map[string]float64{}, lv: map[string][]string{}}
	r.register(name, c)
	return c
}

// Add increments the counter for the given label values.
func (c *Counter) Add(v float64, labelVals ...string) {
	if v < 0 {
		panic("metrics: counter cannot decrease")
	}
	if len(labelVals) != len(c.labels) {
		panic(fmt.Sprintf("metrics: %s expects %d labels", c.name, len(c.labels)))
	}
	k := labelKey(labelVals)
	c.mu.Lock()
	c.vals[k] += v
	if _, ok := c.lv[k]; !ok {
		c.lv[k] = append([]string(nil), labelVals...)
	}
	c.mu.Unlock()
}

// Inc adds 1.
func (c *Counter) Inc(labelVals ...string) { c.Add(1, labelVals...) }

// Value returns the current value (for tests).
func (c *Counter) Value(labelVals ...string) float64 {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.vals[labelKey(labelVals)]
}

func (c *Counter) write(w io.Writer) {
	c.mu.Lock()
	defer c.mu.Unlock()
	fmt.Fprintf(w, "# HELP %s %s\n# TYPE %s counter\n", c.name, c.help, c.name)
	keys := sortedKeys(c.vals)
	for _, k := range keys {
		fmt.Fprintf(w, "%s%s %s\n", c.name, fmtLabels(c.labels, c.lv[k]), fmtFloat(c.vals[k]))
	}
}

// Histogram is a labelled cumulative histogram.
type Histogram struct {
	name, help string
	labels     []string
	buckets    []float64
	mu         sync.Mutex
	series     map[string]*hseries
}

type hseries struct {
	lv     []string
	counts []uint64
	sum    float64
	count  uint64
}

// DefaultLatencyBuckets in seconds.
var DefaultLatencyBuckets = []float64{.005, .01, .025, .05, .1, .25, .5, 1, 2.5, 5, 10}

// NewHistogram registers a histogram.
func (r *Registry) NewHistogram(name, help string, buckets []float64, labels ...string) *Histogram {
	b := append([]float64(nil), buckets...)
	sort.Float64s(b)
	h := &Histogram{name: name, help: help, labels: labels, buckets: b, series: map[string]*hseries{}}
	r.register(name, h)
	return h
}

// Observe records v.
func (h *Histogram) Observe(v float64, labelVals ...string) {
	if len(labelVals) != len(h.labels) {
		panic(fmt.Sprintf("metrics: %s expects %d labels", h.name, len(h.labels)))
	}
	k := labelKey(labelVals)
	h.mu.Lock()
	defer h.mu.Unlock()
	s, ok := h.series[k]
	if !ok {
		s = &hseries{lv: append([]string(nil), labelVals...), counts: make([]uint64, len(h.buckets))}
		h.series[k] = s
	}
	for i, ub := range h.buckets {
		if v <= ub {
			s.counts[i]++
		}
	}
	s.sum += v
	s.count++
}

// ObserveDuration records d in seconds.
func (h *Histogram) ObserveDuration(d time.Duration, labelVals ...string) {
	h.Observe(d.Seconds(), labelVals...)
}

func (h *Histogram) write(w io.Writer) {
	h.mu.Lock()
	defer h.mu.Unlock()
	fmt.Fprintf(w, "# HELP %s %s\n# TYPE %s histogram\n", h.name, h.help, h.name)
	keys := make([]string, 0, len(h.series))
	for k := range h.series {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		s := h.series[k]
		for i, ub := range h.buckets {
			fmt.Fprintf(w, "%s_bucket%s %d\n", h.name, fmtLabels(h.labels, s.lv, "le", fmtFloat(ub)), s.counts[i])
		}
		fmt.Fprintf(w, "%s_bucket%s %d\n", h.name, fmtLabels(h.labels, s.lv, "le", "+Inf"), s.count)
		fmt.Fprintf(w, "%s_sum%s %s\n", h.name, fmtLabels(h.labels, s.lv), fmtFloat(s.sum))
		fmt.Fprintf(w, "%s_count%s %d\n", h.name, fmtLabels(h.labels, s.lv), s.count)
	}
}

func sortedKeys(m map[string]float64) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

func fmtFloat(f float64) string {
	if math.IsInf(f, 1) {
		return "+Inf"
	}
	return strconv.FormatFloat(f, 'g', -1, 64)
}

// HTTPMetrics bundles standard request metrics for a service.
type HTTPMetrics struct {
	Requests *Counter
	Latency  *Histogram
}

// NewHTTPMetrics registers http_requests_total and http_request_duration_seconds.
func NewHTTPMetrics(r *Registry) *HTTPMetrics {
	return &HTTPMetrics{
		Requests: r.NewCounter("http_requests_total", "HTTP requests by method, route and status.", "method", "route", "status"),
		Latency:  r.NewHistogram("http_request_duration_seconds", "HTTP request latency.", DefaultLatencyBuckets, "method", "route"),
	}
}

// Observe matches httpx.Observer.
func (m *HTTPMetrics) Observe(method, route string, status int, d time.Duration) {
	m.Requests.Inc(method, route, strconv.Itoa(status))
	m.Latency.ObserveDuration(d, method, route)
}

// Sum returns the total across all label combinations.
func (c *Counter) Sum() float64 {
	c.mu.Lock()
	defer c.mu.Unlock()
	var t float64
	for _, v := range c.vals {
		t += v
	}
	return t
}
