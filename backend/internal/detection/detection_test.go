package detection

import (
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/cybershield/cybershield/backend/internal/domain"
	"github.com/cybershield/cybershield/backend/internal/ingest"
)

var t0 = time.Date(2026, 12, 5, 10, 0, 0, 0, time.UTC)

func ev(id, typ, ip string, at time.Time, port int) *ingest.Event {
	e := &ingest.Event{EventID: id, EventType: typ, SrcIP: ip, OccurredAt: at, Username: "alice"}
	if port > 0 {
		e.DstPort = &port
	}
	return e
}

func brute() *Rule {
	r := DefaultRules()[0]
	r.ID = "r1"
	return &r
}

func TestThresholdFiresAtThresholdWithinWindow(t *testing.T) {
	ws, r := NewMemoryWindows(), brute()
	var d *Detection
	for i := 0; i < 10; i++ {
		d = Evaluate(r, ev(fmt.Sprint("e", i), "auth.login.failure", "10.0.0.9", t0.Add(time.Duration(i)*time.Second), 0), ws)
		if i < 9 && d != nil {
			t.Fatalf("fired early at %d", i)
		}
	}
	if d == nil || d.Count != 10 || len(d.EvidenceIDs) != 10 || d.AggValue != "10.0.0.9" {
		t.Fatalf("expected detection with 10 evidence events, got %+v", d)
	}
	if d.Matched["count"] != 10 || d.Fingerprint != Fingerprint("r1", "src_ip", "10.0.0.9") {
		t.Errorf("bad matched values/fingerprint: %+v", d)
	}
}

func TestEventsOutsideWindowDoNotCount(t *testing.T) {
	ws, r := NewMemoryWindows(), brute()
	for i := 0; i < 9; i++ {
		Evaluate(r, ev(fmt.Sprint("old", i), "auth.login.failure", "10.0.0.9", t0, 0), ws)
	}
	if d := Evaluate(r, ev("late", "auth.login.failure", "10.0.0.9", t0.Add(6*time.Minute), 0), ws); d != nil {
		t.Fatal("events older than the window must not count")
	}
}

func TestDuplicateDeliveryIsNotDoubleCounted(t *testing.T) {
	ws, r := NewMemoryWindows(), brute()
	for i := 0; i < 30; i++ {
		if d := Evaluate(r, ev("same", "auth.login.failure", "10.0.0.9", t0, 0), ws); d != nil {
			t.Fatal("duplicate event must not reach the threshold")
		}
	}
}

func TestKeysAreIsolatedAndTypeMustMatch(t *testing.T) {
	ws, r := NewMemoryWindows(), brute()
	for i := 0; i < 20; i++ {
		ip := fmt.Sprintf("10.0.0.%d", i)
		if Evaluate(r, ev(fmt.Sprint("e", i), "auth.login.failure", ip, t0, 0), ws) != nil {
			t.Fatal("different IPs must not aggregate")
		}
		if Evaluate(r, ev(fmt.Sprint("s", i), "auth.login.success", "10.9.9.9", t0, 0), ws) != nil {
			t.Fatal("other event types must not match")
		}
	}
}

func TestDistinctCountPortScan(t *testing.T) {
	ws := NewMemoryWindows()
	r := DefaultRules()[1]
	r.ID = "r2"
	// 100 connections to the same port: not a scan
	for i := 0; i < 100; i++ {
		if Evaluate(&r, ev(fmt.Sprint("a", i), "net.connection", "10.1.1.1", t0, 443), ws) != nil {
			t.Fatal("same port repeated must not fire")
		}
	}
	var d *Detection
	for p := 1; p <= 19; p++ {
		d = Evaluate(&r, ev(fmt.Sprint("b", p), "net.connection", "10.1.1.1", t0.Add(time.Second), p), ws)
	}
	if d == nil || d.Count != 20 {
		t.Fatalf("expected 20 distinct ports (443 + 19), got %+v", d)
	}
	if ports := d.Matched["distinct_dst_port"].([]string); len(ports) != 20 {
		t.Errorf("matched ports = %v", ports)
	}
}

func TestConditions(t *testing.T) {
	r := Rule{EventType: "auth.*", Conditions: []Condition{
		{Field: "src_ip", Op: "cidr", Value: "10.0.0.0/8"},
		{Field: "username", Op: "in", Value: []any{"root", "admin"}},
		{Field: "attributes.geo", Op: "neq", Value: "VN"},
	}}
	e := &ingest.Event{EventType: "auth.login.failure", SrcIP: "10.2.3.4", Username: "ROOT", Attributes: map[string]any{"geo": "US"}}
	if !r.Matches(e) {
		t.Error("should match")
	}
	e.SrcIP = "192.168.1.1"
	if r.Matches(e) {
		t.Error("cidr should exclude")
	}
}

func TestValidateAndExplain(t *testing.T) {
	bad := Rule{RuleType: "ml", AggregationKey: "x", Severity: "urgent", Conditions: []Condition{{Field: "nope", Op: "like"}}}
	got := map[string]bool{}
	for _, e := range bad.Validate() {
		got[e.Field] = true
	}
	for _, f := range []string{"name", "rule_type", "event_type", "aggregation_key", "window_seconds", "threshold", "severity", "conditions[0].field", "conditions[0].op"} {
		if !got[f] {
			t.Errorf("missing validation error for %s", f)
		}
	}
	for _, r := range DefaultRules() {
		if errs := r.Validate(); len(errs) > 0 {
			t.Errorf("default rule %s invalid: %v", r.Name, errs)
		}
	}
	ex := brute().Explain()
	if !strings.Contains(ex, "at least 10 events of type auth.login.failure") || !strings.Contains(ex, "5 minutes") || !strings.Contains(ex, "high severity") {
		t.Errorf("explanation unclear: %s", ex)
	}
	_ = domain.SevHigh
}

func TestCooldown(t *testing.T) {
	ws := NewMemoryWindows()
	if !ws.Cooldown("k", t0, time.Minute) || ws.Cooldown("k", t0.Add(30*time.Second), time.Minute) || !ws.Cooldown("k", t0.Add(61*time.Second), time.Minute) {
		t.Error("cooldown semantics wrong")
	}
}
