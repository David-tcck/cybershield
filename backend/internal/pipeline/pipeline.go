// Package pipeline wires ingestion, event processing and detection on top of
// the bus: accept → security-events-raw → normalize + index →
// security-events-normalized → rule evaluation → alert upsert → security-alerts.
package pipeline

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"github.com/cybershield/cybershield/backend/internal/bus"
	"github.com/cybershield/cybershield/backend/internal/detection"
	"github.com/cybershield/cybershield/backend/internal/domain"
	"github.com/cybershield/cybershield/backend/internal/ingest"
	"github.com/cybershield/cybershield/backend/internal/platform/metrics"
	"github.com/cybershield/cybershield/backend/internal/store"
)

// Envelope is the message format on security-events-raw (architecture.md §4).
type Envelope struct {
	SchemaVersion int             `json:"schema_version"`
	EventID       string          `json:"event_id"`
	SourceID      string          `json:"source_id"`
	SourceType    string          `json:"source_type"`
	ReceivedAt    time.Time       `json:"received_at"`
	Payload       json.RawMessage `json:"payload"`
}

// Metrics are the pipeline's Prometheus series.
type Metrics struct {
	Ingested, Processed, Failed, Detections, AlertsCreated *metrics.Counter
	DetectLatency                                          *metrics.Histogram
}

// NewMetrics registers pipeline metrics.
func NewMetrics(r *metrics.Registry) *Metrics {
	return &Metrics{
		Ingested:      r.NewCounter("cybershield_events_ingested_total", "Events accepted by ingestion, by status.", "status"),
		Processed:     r.NewCounter("cybershield_events_processed_total", "Events normalized and indexed."),
		Failed:        r.NewCounter("cybershield_events_failed_total", "Events that failed processing, by stage.", "stage"),
		Detections:    r.NewCounter("cybershield_detections_total", "Rule matches, by rule.", "rule"),
		AlertsCreated: r.NewCounter("cybershield_alerts_created_total", "Alerts created, by severity.", "severity"),
		DetectLatency: r.NewHistogram("cybershield_ingest_to_alert_seconds", "Time from event receipt to alert creation.", metrics.DefaultLatencyBuckets),
	}
}

// Pipeline holds the dependencies of the three stages.
type Pipeline struct {
	St  *store.Memory
	Bus bus.Bus
	Win detection.WindowStore
	M   *Metrics
	Log *slog.Logger
	Now func() time.Time

	dmu   sync.Mutex
	dedup map[string]time.Time
}

// New builds a pipeline and subscribes its consumers on the bus.
func New(st *store.Memory, b bus.Bus, win detection.WindowStore, m *Metrics, log *slog.Logger) *Pipeline {
	p := &Pipeline{St: st, Bus: b, Win: win, M: m, Log: log, Now: func() time.Time { return time.Now().UTC() }, dedup: map[string]time.Time{}}
	b.Subscribe(bus.TopicRaw, "event-processor", p.process)
	b.Subscribe(bus.TopicNormalized, "detection-worker", p.detect)
	return p
}

// Result is the per-event ingestion outcome.
type Result struct {
	EventID string `json:"event_id,omitempty"`
	Status  string `json:"status"` // accepted | duplicate | rejected
}

const dedupTTL = 10 * time.Minute

func (p *Pipeline) seen(fp string, now time.Time) bool {
	p.dmu.Lock()
	defer p.dmu.Unlock()
	if t, ok := p.dedup[fp]; ok && now.Sub(t) < dedupTTL {
		return true
	}
	if len(p.dedup) > 500_000 {
		for k, t := range p.dedup {
			if now.Sub(t) >= dedupTTL {
				delete(p.dedup, k)
			}
		}
	}
	p.dedup[fp] = now
	return false
}

func (p *Pipeline) forget(fp string) {
	p.dmu.Lock()
	delete(p.dedup, fp)
	p.dmu.Unlock()
}

// Accept validates one raw event from an authenticated source and publishes
// it. It returns *ingest.ValidationError for bad input and bus.ErrFull when
// the pipeline is saturated (callers answer 503 so sources retry; FR-ING-010).
func (p *Pipeline) Accept(ctx context.Context, src store.DataSource, raw []byte) (Result, error) {
	now := p.Now()
	ev, err := ingest.Normalize(raw, ingest.Source{ID: src.ID, Type: src.Type}, now)
	if err != nil {
		p.M.Ingested.Inc("rejected")
		return Result{Status: "rejected"}, err
	}
	if p.seen(ev.Fingerprint, now) {
		p.M.Ingested.Inc("duplicate")
		return Result{EventID: ev.EventID, Status: "duplicate"}, nil
	}
	env, _ := json.Marshal(Envelope{SchemaVersion: ingest.SchemaVersion, EventID: ev.EventID, SourceID: src.ID,
		SourceType: src.Type, ReceivedAt: now, Payload: raw})
	if err := p.Bus.Publish(ctx, bus.TopicRaw, ev.PartitionKey(), env); err != nil {
		p.forget(ev.Fingerprint) // let the source retry
		p.M.Failed.Inc("publish")
		return Result{}, err
	}
	p.M.Ingested.Inc("accepted")
	return Result{EventID: ev.EventID, Status: "accepted"}, nil
}

func (p *Pipeline) process(ctx context.Context, m bus.Message) error {
	var env Envelope
	if err := json.Unmarshal(m.Value, &env); err != nil {
		p.M.Failed.Inc("decode")
		return bus.Permanent(fmt.Errorf("decode envelope: %w", err))
	}
	if env.SchemaVersion != ingest.SchemaVersion {
		p.M.Failed.Inc("schema")
		return bus.Permanent(fmt.Errorf("unsupported schema_version %d", env.SchemaVersion))
	}
	ev, err := ingest.Normalize(env.Payload, ingest.Source{ID: env.SourceID, Type: env.SourceType}, env.ReceivedAt)
	if err != nil { // FR-NORM-004: record and continue, never crash the consumer
		p.M.Failed.Inc("normalize")
		_, _ = p.St.MutateSource(env.SourceID, func(s *store.DataSource) { s.ErrorCount++ })
		return bus.Permanent(err)
	}
	ev.EventID = env.EventID
	if p.St.IndexEvent(*ev) {
		_, _ = p.St.MutateSource(env.SourceID, func(s *store.DataSource) {
			s.EventsReceived++
			t := env.ReceivedAt
			s.LastEventAt = &t
		})
	}
	out, _ := json.Marshal(ev)
	if err := p.Bus.Publish(ctx, bus.TopicNormalized, m.Key, out); err != nil {
		return err // retried; indexing is idempotent
	}
	p.M.Processed.Inc()
	return nil
}

func (p *Pipeline) detect(ctx context.Context, m bus.Message) error {
	var ev ingest.Event
	if err := json.Unmarshal(m.Value, &ev); err != nil {
		p.M.Failed.Inc("decode")
		return bus.Permanent(err)
	}
	for _, r := range p.St.ListRules(true) {
		d := p.evalSafe(&r, &ev)
		if d == nil {
			continue
		}
		p.M.Detections.Inc(r.Name)
		a, created, ok := p.Raise(d, &ev)
		if !ok {
			continue
		}
		if created {
			p.M.AlertsCreated.Inc(string(a.Severity))
			p.M.DetectLatency.ObserveDuration(p.Now().Sub(ev.ReceivedAt))
			p.Log.Info("alert created", "alert_id", a.ID, "rule", r.Name, "severity", a.Severity)
		}
		msg, _ := json.Marshal(map[string]any{"alert_id": a.ID, "fingerprint": a.Fingerprint, "created": created, "rule_id": r.ID})
		_ = p.Bus.Publish(ctx, bus.TopicAlerts, a.Fingerprint, msg)
	}
	return nil
}

// evalSafe isolates rule failures (FR-DET-006): a panicking rule is logged and skipped.
func (p *Pipeline) evalSafe(r *detection.Rule, ev *ingest.Event) (d *detection.Detection) {
	defer func() {
		if v := recover(); v != nil {
			p.M.Failed.Inc("rule")
			p.Log.Error("rule evaluation failed", "rule_id", r.ID, "panic", v)
			d = nil
		}
	}()
	return detection.Evaluate(r, ev, p.Win)
}

const maxAlertEvidence = 200

// Raise converts a detection into an alert: update the open alert with the
// same fingerprint, or create one unless the cooldown suppresses it (FR-DET-004).
func (p *Pipeline) Raise(d *detection.Detection, ev *ingest.Event) (store.Alert, bool, bool) {
	r := d.Rule
	update := func(a *store.Alert) {
		if d.LastSeen.After(a.LastSeen) {
			a.LastSeen = d.LastSeen
		}
		have := make(map[string]bool, len(a.EvidenceEventIDs))
		for _, id := range a.EvidenceEventIDs {
			have[id] = true
		}
		merged := append([]string(nil), a.EvidenceEventIDs...)
		for _, id := range d.EvidenceIDs {
			if !have[id] {
				merged = append(merged, id)
				a.OccurrenceCount++
			}
		}
		if len(merged) > maxAlertEvidence {
			merged = merged[len(merged)-maxAlertEvidence:]
		}
		a.EvidenceEventIDs, a.MatchedValues = merged, d.Matched
	}
	allow := func() bool {
		if r.CooldownSeconds <= 0 {
			return true
		}
		return p.Win.Cooldown("cooldown|"+d.Fingerprint, p.Now(), time.Duration(r.CooldownSeconds)*time.Second)
	}
	create := func() store.Alert {
		ent := map[string]any{r.AggregationKey: d.AggValue}
		if r.AggregationKey != "src_ip" && ev.SrcIP != "" {
			ent["src_ip"] = ev.SrcIP
		}
		if r.AggregationKey != "dst_ip" && ev.DstIP != "" {
			ent["dst_ip"] = ev.DstIP
		}
		return store.Alert{RuleID: r.ID, RuleName: r.Name, RuleVersion: r.Version,
			Title:       fmt.Sprintf("%s (%s %s)", r.Name, r.AggregationKey, d.AggValue),
			Description: r.Explain(), Severity: r.Severity, Status: domain.AlertNew,
			FirstSeen: d.FirstSeen, LastSeen: d.LastSeen, OccurrenceCount: len(d.EvidenceIDs),
			SourceEntities: ent, MatchedValues: d.Matched, EvidenceEventIDs: append([]string(nil), d.EvidenceIDs...)}
	}
	return p.St.UpsertAlert(d.Fingerprint, update, allow, create)
}

// Seed creates the default rules when none exist.
func Seed(st *store.Memory, createdBy string) {
	if len(st.ListRules(false)) > 0 {
		return
	}
	for _, r := range detection.DefaultRules() {
		r.CreatedBy, r.UpdatedBy = createdBy, createdBy
		_, _ = st.SaveRule(r)
	}
}
