// Package detection implements configurable, explainable detection rules
// (FR-DET): threshold and distinct-count aggregations over sliding windows.
package detection

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/netip"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/cybershield/cybershield/backend/internal/domain"
	"github.com/cybershield/cybershield/backend/internal/ingest"
)

// Rule types.
const (
	TypeThreshold     = "threshold"
	TypeDistinctCount = "distinct_count"
)

// Condition is one field predicate; all conditions of a rule must match.
type Condition struct {
	Field string `json:"field"`
	Op    string `json:"op"` // eq | neq | in | contains | cidr
	Value any    `json:"value"`
}

// Rule is a detection rule definition.
type Rule struct {
	ID              string          `json:"id"`
	Name            string          `json:"name"`
	Description     string          `json:"description"`
	RuleType        string          `json:"rule_type"`
	EventType       string          `json:"event_type"`
	Conditions      []Condition     `json:"conditions"`
	AggregationKey  string          `json:"aggregation_key"`
	DistinctField   string          `json:"distinct_field,omitempty"`
	WindowSeconds   int             `json:"window_seconds"`
	Threshold       int             `json:"threshold"`
	Severity        domain.Severity `json:"severity"`
	CooldownSeconds int             `json:"cooldown_seconds"`
	Enabled         bool            `json:"enabled"`
	Version         int             `json:"version"`
	CreatedBy       string          `json:"-"`
	UpdatedBy       string          `json:"-"`
	CreatedAt       time.Time       `json:"created_at"`
	UpdatedAt       time.Time       `json:"updated_at"`
}

// FieldError is one validation problem.
type FieldError struct{ Field, Issue string }

var (
	aggKeys     = map[string]bool{"src_ip": true, "username": true, "dst_ip": true, "source_id": true}
	matchFields = map[string]bool{"event_type": true, "src_ip": true, "dst_ip": true, "src_port": true, "dst_port": true,
		"username": true, "action": true, "protocol": true, "severity": true, "source_id": true, "message": true}
	ops = map[string]bool{"eq": true, "neq": true, "in": true, "contains": true, "cidr": true}
)

// Validate returns every problem with the rule definition (empty = valid).
func (r *Rule) Validate() []FieldError {
	var errs []FieldError
	add := func(f, i string) { errs = append(errs, FieldError{f, i}) }
	if n := len(strings.TrimSpace(r.Name)); n == 0 || n > 120 {
		add("name", "is required and must be at most 120 characters")
	}
	if len(r.Description) > 2000 {
		add("description", "must be at most 2000 characters")
	}
	if r.RuleType != TypeThreshold && r.RuleType != TypeDistinctCount {
		add("rule_type", "must be threshold or distinct_count")
	}
	if strings.TrimSpace(r.EventType) == "" {
		add("event_type", "is required")
	}
	if !aggKeys[r.AggregationKey] {
		add("aggregation_key", "must be one of src_ip, username, dst_ip, source_id")
	}
	if r.RuleType == TypeDistinctCount && !matchFields[r.DistinctField] {
		add("distinct_field", "is required for distinct_count rules (e.g. dst_port)")
	}
	if r.WindowSeconds < 1 || r.WindowSeconds > 86400 {
		add("window_seconds", "must be between 1 and 86400")
	}
	if r.Threshold < 1 || r.Threshold > 1000000 {
		add("threshold", "must be between 1 and 1000000")
	}
	if !r.Severity.Valid() {
		add("severity", "must be one of critical, high, medium, low, info")
	}
	if r.CooldownSeconds < 0 || r.CooldownSeconds > 86400 {
		add("cooldown_seconds", "must be between 0 and 86400")
	}
	if len(r.Conditions) > 20 {
		add("conditions", "must have at most 20 entries")
	}
	for i, c := range r.Conditions {
		f := fmt.Sprintf("conditions[%d]", i)
		if !matchFields[c.Field] && !strings.HasPrefix(c.Field, "attributes.") {
			add(f+".field", "is not a known event field")
		}
		if !ops[c.Op] {
			add(f+".op", "must be one of eq, neq, in, contains, cidr")
			continue
		}
		switch c.Op {
		case "in":
			if l, ok := c.Value.([]any); !ok || len(l) == 0 {
				add(f+".value", "must be a non-empty list for op in")
			}
		case "cidr":
			if _, err := netip.ParsePrefix(fmt.Sprint(c.Value)); err != nil {
				add(f+".value", "must be a CIDR such as 10.0.0.0/8")
			}
		default:
			if c.Value == nil || fmt.Sprint(c.Value) == "" {
				add(f+".value", "is required")
			}
		}
	}
	return errs
}

// Explain describes the rule in plain language (Journey D).
func (r *Rule) Explain() string {
	var b strings.Builder
	what := "events of type " + r.EventType
	if r.EventType == "*" {
		what = "events of any type"
	}
	if r.RuleType == TypeDistinctCount {
		fmt.Fprintf(&b, "Fires when a single %s is seen with at least %d different %s values in %s within %s",
			label(r.AggregationKey), r.Threshold, label(r.DistinctField), what, dur(r.WindowSeconds))
	} else {
		fmt.Fprintf(&b, "Fires when at least %d %s occur for the same %s within %s",
			r.Threshold, what, label(r.AggregationKey), dur(r.WindowSeconds))
	}
	for i, c := range r.Conditions {
		if i == 0 {
			b.WriteString(", counting only events where ")
		} else {
			b.WriteString(" and ")
		}
		switch c.Op {
		case "eq":
			fmt.Fprintf(&b, "%s is %v", label(c.Field), c.Value)
		case "neq":
			fmt.Fprintf(&b, "%s is not %v", label(c.Field), c.Value)
		case "in":
			fmt.Fprintf(&b, "%s is one of %v", label(c.Field), c.Value)
		case "contains":
			fmt.Fprintf(&b, "%s contains %q", label(c.Field), fmt.Sprint(c.Value))
		case "cidr":
			fmt.Fprintf(&b, "%s is inside %v", label(c.Field), c.Value)
		}
	}
	fmt.Fprintf(&b, ". Creates a %s severity alert", r.Severity)
	if r.CooldownSeconds > 0 {
		fmt.Fprintf(&b, "; after an alert is created, no new alert for the same %s is created for %s", label(r.AggregationKey), dur(r.CooldownSeconds))
	}
	b.WriteString(".")
	return b.String()
}

func label(f string) string {
	m := map[string]string{"src_ip": "source IP", "dst_ip": "destination IP", "dst_port": "destination port", "src_port": "source port",
		"username": "username", "source_id": "data source", "event_type": "event type"}
	if l, ok := m[f]; ok {
		return l
	}
	return f
}

func dur(sec int) string {
	switch {
	case sec%3600 == 0:
		return plural(sec/3600, "hour")
	case sec%60 == 0:
		return plural(sec/60, "minute")
	}
	return plural(sec, "second")
}

func plural(n int, u string) string {
	if n == 1 {
		return "1 " + u
	}
	return fmt.Sprintf("%d %ss", n, u)
}

// Field returns an event field as a string ("" when absent).
func Field(ev *ingest.Event, name string) string {
	switch name {
	case "event_type":
		return ev.EventType
	case "src_ip":
		return ev.SrcIP
	case "dst_ip":
		return ev.DstIP
	case "username":
		return ev.Username
	case "action":
		return ev.Action
	case "protocol":
		return ev.Protocol
	case "severity":
		return string(ev.Severity)
	case "source_id":
		return ev.SourceID
	case "message":
		return ev.Message
	case "src_port":
		if ev.SrcPort != nil {
			return fmt.Sprint(*ev.SrcPort)
		}
	case "dst_port":
		if ev.DstPort != nil {
			return fmt.Sprint(*ev.DstPort)
		}
	default:
		if k, ok := strings.CutPrefix(name, "attributes."); ok {
			if v, ok := ev.Attributes[k]; ok && v != nil {
				return fmt.Sprint(v)
			}
		}
	}
	return ""
}

// Matches reports whether the event satisfies the rule's event type and conditions.
func (r *Rule) Matches(ev *ingest.Event) bool {
	if !typeMatch(r.EventType, ev.EventType) {
		return false
	}
	for _, c := range r.Conditions {
		got := Field(ev, c.Field)
		want := strings.ToLower(fmt.Sprint(c.Value))
		ok := false
		switch c.Op {
		case "eq":
			ok = strings.EqualFold(got, want)
		case "neq":
			ok = !strings.EqualFold(got, want)
		case "contains":
			ok = strings.Contains(strings.ToLower(got), want)
		case "in":
			if l, isList := c.Value.([]any); isList {
				for _, v := range l {
					if strings.EqualFold(got, fmt.Sprint(v)) {
						ok = true
					}
				}
			}
		case "cidr":
			p, err1 := netip.ParsePrefix(fmt.Sprint(c.Value))
			a, err2 := netip.ParseAddr(got)
			ok = err1 == nil && err2 == nil && p.Contains(a)
		}
		if !ok {
			return false
		}
	}
	return true
}

func typeMatch(pattern, t string) bool {
	pattern = strings.ToLower(pattern)
	if pattern == "*" {
		return true
	}
	if p, ok := strings.CutSuffix(pattern, "*"); ok {
		return strings.HasPrefix(t, p)
	}
	return pattern == t
}

// WindowStore keeps per-key sliding windows. The memory implementation is in
// this package; a Redis implementation satisfies the same interface.
type WindowStore interface {
	// Add records (eventID, value) at ts under key and returns every entry
	// whose timestamp lies in (ts-window, ts]. Re-adding an eventID is a no-op
	// (duplicate delivery must not double count).
	Add(key string, ts time.Time, eventID, value string, window time.Duration) []Entry
	// Cooldown returns true and starts a cooldown when none is active for key.
	Cooldown(key string, now time.Time, d time.Duration) bool
}

// Entry is one event inside a window.
type Entry struct {
	TS      time.Time
	EventID string
	Value   string
}

// Detection is a rule match for one aggregation value.
type Detection struct {
	Rule        Rule
	AggValue    string
	Count       int
	EvidenceIDs []string
	Matched     map[string]any
	FirstSeen   time.Time
	LastSeen    time.Time
	Fingerprint string
}

// Fingerprint is stable per (rule, aggregation key, aggregation value) (FR-DET-004).
func Fingerprint(ruleID, aggKey, aggValue string) string {
	h := sha256.Sum256([]byte(ruleID + "\x00" + aggKey + "\x00" + aggValue))
	return hex.EncodeToString(h[:16])
}

const maxEvidence = 100

// Evaluate feeds one event to one rule. It returns a detection when the
// window count reaches the threshold, else nil.
func Evaluate(r *Rule, ev *ingest.Event, ws WindowStore) *Detection {
	_, d := Observe(r, ev, ws)
	return d
}

// Observe is Evaluate that also reports the current window count for the
// event's aggregation value (0 when the event does not match the rule).
func Observe(r *Rule, ev *ingest.Event, ws WindowStore) (int, *Detection) {
	if !r.Matches(ev) {
		return 0, nil
	}
	agg := Field(ev, r.AggregationKey)
	if agg == "" {
		return 0, nil
	}
	val := ""
	if r.RuleType == TypeDistinctCount {
		if val = Field(ev, r.DistinctField); val == "" {
			return 0, nil
		}
	}
	entries := ws.Add(r.ID+"|"+agg, ev.OccurredAt, ev.EventID, val, time.Duration(r.WindowSeconds)*time.Second)
	count := len(entries)
	matched := map[string]any{r.AggregationKey: agg, "window_seconds": r.WindowSeconds, "threshold": r.Threshold}
	if r.RuleType == TypeDistinctCount {
		set := map[string]bool{}
		for _, e := range entries {
			set[e.Value] = true
		}
		count = len(set)
		vals := make([]string, 0, len(set))
		for v := range set {
			vals = append(vals, v)
		}
		sort.Strings(vals)
		if len(vals) > 50 {
			vals = vals[:50]
		}
		matched["distinct_"+r.DistinctField] = vals
	}
	matched["count"] = count
	if count < r.Threshold {
		return count, nil
	}
	d := &Detection{Rule: *r, AggValue: agg, Count: count, Matched: matched,
		Fingerprint: Fingerprint(r.ID, r.AggregationKey, agg), FirstSeen: entries[0].TS, LastSeen: entries[len(entries)-1].TS}
	start := max(0, len(entries)-maxEvidence)
	for _, e := range entries[start:] {
		d.EvidenceIDs = append(d.EvidenceIDs, e.EventID)
	}
	return count, d
}

// MemoryWindows is an in-process WindowStore.
type MemoryWindows struct {
	mu        sync.Mutex
	windows   map[string][]Entry
	cooldowns map[string]time.Time
	maxPerKey int
}

// NewMemoryWindows creates an empty store.
func NewMemoryWindows() *MemoryWindows {
	return &MemoryWindows{windows: map[string][]Entry{}, cooldowns: map[string]time.Time{}, maxPerKey: 20000}
}

// Add implements WindowStore.
func (m *MemoryWindows) Add(key string, ts time.Time, eventID, value string, window time.Duration) []Entry {
	m.mu.Lock()
	defer m.mu.Unlock()
	es := m.windows[key]
	dup := false
	for i := len(es) - 1; i >= 0; i-- {
		if es[i].EventID == eventID {
			dup = true
			break
		}
	}
	if !dup {
		es = append(es, Entry{TS: ts, EventID: eventID, Value: value})
		// keep ordered by time (events may arrive slightly out of order)
		for i := len(es) - 1; i > 0 && es[i].TS.Before(es[i-1].TS); i-- {
			es[i], es[i-1] = es[i-1], es[i]
		}
	}
	// drop entries older than the newest timestamp minus the window
	cut := es[len(es)-1].TS.Add(-window)
	i := 0
	for i < len(es) && !es[i].TS.After(cut) {
		i++
	}
	es = es[i:]
	if len(es) > m.maxPerKey {
		es = es[len(es)-m.maxPerKey:]
	}
	m.windows[key] = es
	var out []Entry
	lo := ts.Add(-window)
	for _, e := range es {
		if e.TS.After(lo) && !e.TS.After(ts) {
			out = append(out, e)
		}
	}
	return out
}

// Cooldown implements WindowStore.
func (m *MemoryWindows) Cooldown(key string, now time.Time, d time.Duration) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	if until, ok := m.cooldowns[key]; ok && now.Before(until) {
		return false
	}
	if len(m.cooldowns) > 100000 {
		for k, u := range m.cooldowns {
			if !now.Before(u) {
				delete(m.cooldowns, k)
			}
		}
	}
	m.cooldowns[key] = now.Add(d)
	return true
}

// DefaultRules returns the four MVP rules (PRD §5.5) with their example defaults.
func DefaultRules() []Rule {
	return []Rule{
		{Name: "Brute-force Login", Description: "Many failed logins from one source IP.", RuleType: TypeThreshold,
			EventType: "auth.login.failure", AggregationKey: "src_ip", WindowSeconds: 300, Threshold: 10,
			Severity: domain.SevHigh, CooldownSeconds: 300, Enabled: true},
		{Name: "Port Scan", Description: "One source IP connecting to many distinct destination ports.", RuleType: TypeDistinctCount,
			EventType: "net.connection", AggregationKey: "src_ip", DistinctField: "dst_port", WindowSeconds: 60, Threshold: 20,
			Severity: domain.SevMedium, CooldownSeconds: 300, Enabled: true},
		{Name: "Traffic Spike", Description: "Connection volume from one source above a fixed threshold (simple threshold, not ML).", RuleType: TypeThreshold,
			EventType: "net.connection", AggregationKey: "src_ip", WindowSeconds: 60, Threshold: 200,
			Severity: domain.SevMedium, CooldownSeconds: 300, Enabled: true},
		{Name: "Repeated Access Denied", Description: "Repeated denied-access events for one user.", RuleType: TypeThreshold,
			EventType: "access.denied", AggregationKey: "username", WindowSeconds: 300, Threshold: 5,
			Severity: domain.SevMedium, CooldownSeconds: 300, Enabled: true},
	}
}
