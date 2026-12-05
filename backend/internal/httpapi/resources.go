package httpapi

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/cybershield/cybershield/backend/internal/auth"
	"github.com/cybershield/cybershield/backend/internal/bus"
	"github.com/cybershield/cybershield/backend/internal/detection"
	"github.com/cybershield/cybershield/backend/internal/ingest"
	"github.com/cybershield/cybershield/backend/internal/platform/httpx"
	"github.com/cybershield/cybershield/backend/internal/store"
)

// ---------- data sources ----------

type sourceWithToken struct {
	store.DataSource
	Token string `json:"token"`
}

func (s *Server) listSources(c *hctx) (int, any, error) {
	return 200, listResp{Items: s.St.ListSources()}, nil
}

func (s *Server) getSource(c *hctx) (int, any, error) {
	src, err := s.St.SourceByID(c.r.PathValue("sourceId"))
	return 200, src, mapStoreErr(err, "Data source")
}

func validSourceFields(name, typ, desc string) []httpx.FieldIssue {
	var is []httpx.FieldIssue
	if n := len(strings.TrimSpace(name)); n == 0 || n > 100 {
		is = append(is, httpx.FieldIssue{Field: "name", Issue: "is required (max 100 characters)"})
	}
	if n := len(strings.TrimSpace(typ)); n == 0 || n > 50 {
		is = append(is, httpx.FieldIssue{Field: "type", Issue: "is required (max 50 characters)"})
	}
	if len(desc) > 1000 {
		is = append(is, httpx.FieldIssue{Field: "description", Issue: "must be at most 1000 characters"})
	}
	return is
}

func (s *Server) createSource(c *hctx) (int, any, error) {
	var in struct{ Name, Type, Description string }
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	if is := validSourceFields(in.Name, in.Type, in.Description); len(is) > 0 {
		return 0, nil, badMany(is)
	}
	token, hash, prefix := auth.NewSourceToken()
	src := s.St.CreateSource(store.DataSource{Name: strings.TrimSpace(in.Name), Type: strings.TrimSpace(in.Type), Description: in.Description,
		TokenHash: hash, TokenPrefix: prefix, CreatedBy: c.user.ID})
	s.audit(c, "data_source.created", "data_source", src.ID, nil, map[string]any{"name": src.Name, "type": src.Type})
	return 201, sourceWithToken{src, token}, nil // the only time the token is returned
}

func (s *Server) patchSource(c *hctx) (int, any, error) {
	var in struct{ Name, Description *string }
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	old, err := s.St.SourceByID(c.r.PathValue("sourceId"))
	if err != nil {
		return 0, nil, errNotFound("Data source")
	}
	name, desc := old.Name, old.Description
	if in.Name != nil {
		name = *in.Name
	}
	if in.Description != nil {
		desc = *in.Description
	}
	if is := validSourceFields(name, old.Type, desc); len(is) > 0 {
		return 0, nil, badMany(is)
	}
	src, _ := s.St.MutateSource(old.ID, func(d *store.DataSource) { d.Name, d.Description = strings.TrimSpace(name), desc })
	s.audit(c, "data_source.updated", "data_source", src.ID, map[string]any{"name": old.Name}, map[string]any{"name": src.Name})
	return 200, src, nil
}

func (s *Server) rotateToken(c *hctx) (int, any, error) {
	token, hash, prefix := auth.NewSourceToken()
	src, err := s.St.MutateSource(c.r.PathValue("sourceId"), func(d *store.DataSource) {
		d.TokenHash, d.TokenPrefix, d.Status = hash, prefix, "active"
	})
	if err != nil {
		return 0, nil, errNotFound("Data source")
	}
	s.audit(c, "data_source.token_rotated", "data_source", src.ID, nil, map[string]any{"token_prefix": prefix})
	return 200, sourceWithToken{src, token}, nil
}

func (s *Server) revokeToken(c *hctx) (int, any, error) {
	src, err := s.St.MutateSource(c.r.PathValue("sourceId"), func(d *store.DataSource) { d.TokenHash, d.TokenPrefix, d.Status = "", "", "revoked" })
	if err != nil {
		return 0, nil, errNotFound("Data source")
	}
	s.audit(c, "data_source.token_revoked", "data_source", src.ID, nil, map[string]any{"status": "revoked"})
	return 200, src, nil
}

// ---------- ingestion (data-source token auth) ----------

func (s *Server) sourceFromToken(w http.ResponseWriter, r *http.Request) (store.DataSource, bool) {
	tok, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
	if !ok || !strings.HasPrefix(tok, auth.SourceTokenPrefix) {
		httpx.WriteError(w, r, httpx.NewError(http.StatusUnauthorized, httpx.CodeUnauth, "A valid data-source token is required (Authorization: Bearer csk_…)."))
		return store.DataSource{}, false
	}
	src, err := s.St.SourceByTokenHash(auth.HashToken(tok))
	if err != nil {
		httpx.WriteError(w, r, httpx.NewError(http.StatusUnauthorized, httpx.CodeUnauth, "Unknown or revoked data-source token."))
		return store.DataSource{}, false
	}
	return src, true
}

func (s *Server) ingestAllowed(w http.ResponseWriter, r *http.Request, src store.DataSource, n int) bool {
	if ok, wait := s.ingestLim.AllowN(src.ID, n); !ok {
		w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
		httpx.WriteError(w, r, httpx.NewError(http.StatusTooManyRequests, httpx.CodeRateLimited,
			fmt.Sprintf("Ingestion rate limit exceeded for this data source (%d events/second).", s.Cfg.IngestPerSec)))
		return false
	}
	return true
}

func validationIssues(err error) ([]httpx.FieldIssue, bool) {
	var ve *ingest.ValidationError
	if !errors.As(err, &ve) {
		return nil, false
	}
	is := make([]httpx.FieldIssue, len(ve.Fields))
	for i, f := range ve.Fields {
		is[i] = httpx.FieldIssue{Field: f.Field, Issue: f.Issue}
	}
	return is, true
}

func unavailable(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Retry-After", "1")
	httpx.WriteError(w, r, httpx.NewError(http.StatusServiceUnavailable, httpx.CodeUnavailable, "The event pipeline is saturated. Retry shortly."))
}

func (s *Server) ingestOne(w http.ResponseWriter, r *http.Request) {
	src, ok := s.sourceFromToken(w, r)
	if !ok || !s.ingestAllowed(w, r, src, 1) {
		return
	}
	var raw json.RawMessage
	if err := httpx.DecodeJSON(r, &raw, false); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	res, err := s.Pipe.Accept(r.Context(), src, raw)
	if err != nil {
		if is, isVal := validationIssues(err); isVal {
			httpx.WriteError(w, r, httpx.NewError(http.StatusBadRequest, httpx.CodeValidation, "The event is invalid.", is...))
			return
		}
		unavailable(w, r)
		return
	}
	httpx.WriteJSON(w, http.StatusAccepted, res)
}

type batchItem struct {
	EventID string             `json:"event_id,omitempty"`
	Status  string             `json:"status"`
	Errors  []httpx.FieldIssue `json:"errors,omitempty"`
}

func (s *Server) ingestBatch(w http.ResponseWriter, r *http.Request) {
	src, ok := s.sourceFromToken(w, r)
	if !ok {
		return
	}
	var in struct {
		Events []json.RawMessage `json:"events"`
	}
	if err := httpx.DecodeJSON(r, &in, false); err != nil {
		httpx.WriteError(w, r, err)
		return
	}
	if n := len(in.Events); n == 0 || n > s.Cfg.MaxBatch {
		httpx.WriteError(w, r, bad("events", fmt.Sprintf("must contain between 1 and %d events", s.Cfg.MaxBatch)))
		return
	}
	if !s.ingestAllowed(w, r, src, len(in.Events)) {
		return
	}
	out := struct {
		Accepted int         `json:"accepted"`
		Rejected int         `json:"rejected"`
		Results  []batchItem `json:"results"`
	}{Results: make([]batchItem, 0, len(in.Events))}
	for _, raw := range in.Events {
		res, err := s.Pipe.Accept(r.Context(), src, raw)
		switch {
		case err == nil:
			out.Accepted++
			out.Results = append(out.Results, batchItem{EventID: res.EventID, Status: res.Status})
		case errors.Is(err, bus.ErrFull):
			if out.Accepted == 0 { // nothing accepted: let the source retry the whole batch
				unavailable(w, r)
				return
			}
			out.Rejected++
			out.Results = append(out.Results, batchItem{Status: "rejected", Errors: []httpx.FieldIssue{{Field: "pipeline", Issue: "saturated; retry this event"}}})
		default:
			is, _ := validationIssues(err)
			out.Rejected++
			out.Results = append(out.Results, batchItem{Status: "rejected", Errors: is})
		}
	}
	httpx.WriteJSON(w, http.StatusAccepted, out)
}

// ---------- events ----------

func (s *Server) listEvents(c *hctx) (int, any, error) {
	q := store.EventQuery{EventType: strings.ToLower(c.q("event_type")), Username: c.q("username"), Action: strings.ToLower(c.q("action")), Q: c.q("q")}
	var err error
	if q.From, q.To, err = c.timeRange(0); err != nil {
		return 0, nil, err
	}
	if q.Severity, err = c.severity("severity"); err != nil {
		return 0, nil, err
	}
	if q.SrcIP, err = c.ip("src_ip"); err != nil {
		return 0, nil, err
	}
	if q.DstIP, err = c.ip("dst_ip"); err != nil {
		return 0, nil, err
	}
	if len(q.Q) > 256 {
		return 0, nil, bad("q", "must be at most 256 characters")
	}
	if q.Page, q.PageSize, err = c.paging(); err != nil {
		return 0, nil, err
	}
	switch c.q("sort") {
	case "", "-occurred_at":
	case "occurred_at":
		q.Asc = true
	default:
		return 0, nil, bad("sort", "must be occurred_at or -occurred_at")
	}
	items, total := s.St.SearchEvents(q)
	return 200, listResp{Items: items, Page: &pageInfo{q.Page, q.PageSize, total}}, nil
}

func (s *Server) getEvent(c *hctx) (int, any, error) {
	ev, err := s.St.EventByID(c.r.PathValue("eventId"))
	return 200, ev, mapStoreErr(err, "Event")
}

func (s *Server) relatedEvent(c *hctx) (int, any, error) {
	id := c.r.PathValue("eventId")
	if _, err := s.St.EventByID(id); err != nil {
		return 0, nil, errNotFound("Event")
	}
	alerts, incs, seen := []alertView{}, []incidentView{}, map[string]bool{}
	for _, a := range s.St.AlertsForEvent(id) {
		alerts = append(alerts, s.alertView(a))
		for _, l := range s.St.Links("", a.ID) {
			if inc, err := s.St.IncidentByID(l.IncidentID); err == nil && !seen[inc.ID] {
				seen[inc.ID] = true
				incs = append(incs, s.incidentView(inc))
			}
		}
	}
	return 200, map[string]any{"alerts": alerts, "incidents": incs}, nil
}

// ---------- dashboard ----------

func (s *Server) dashSummary(c *hctx) (int, any, error) {
	from, to, err := c.timeRange(24 * time.Hour)
	if err != nil {
		return 0, nil, err
	}
	total, _, _, _ := s.St.EventStats(from, to, 0, 0)
	return 200, map[string]any{"total_events": total, "active_alerts_by_severity": s.St.AlertCounts(),
		"incidents_by_status": s.St.IncidentCounts(), "from": from, "to": to, "generated_at": time.Now().UTC()}, nil
}

var intervals = map[string]time.Duration{"10s": 10 * time.Second, "1m": time.Minute, "5m": 5 * time.Minute, "1h": time.Hour, "1d": 24 * time.Hour}

func (s *Server) dashTrends(c *hctx) (int, any, error) {
	from, to, err := c.timeRange(24 * time.Hour)
	if err != nil {
		return 0, nil, err
	}
	name := c.q("interval")
	if name == "" { // pick the finest interval that keeps the chart under ~120 buckets
		for _, n := range []string{"10s", "1m", "5m", "1h", "1d"} {
			name = n
			if to.Sub(from)/intervals[n] <= 120 {
				break
			}
		}
	}
	iv, ok := intervals[name]
	if !ok {
		return 0, nil, bad("interval", "must be one of 10s, 1m, 5m, 1h, 1d")
	}
	if to.Sub(from)/iv > 1000 {
		return 0, nil, bad("interval", "is too fine for this time range")
	}
	_, buckets, _, _ := s.St.EventStats(from, to, iv, 0)
	return 200, map[string]any{"interval": name, "buckets": buckets, "from": from, "to": to}, nil
}

func (s *Server) dashTop(c *hctx) (int, any, error) {
	from, to, err := c.timeRange(24 * time.Hour)
	if err != nil {
		return 0, nil, err
	}
	limit := 10
	if v := c.q("limit"); v != "" {
		if limit, err = strconv.Atoi(v); err != nil || limit < 1 || limit > 50 {
			return 0, nil, bad("limit", "must be between 1 and 50")
		}
	}
	_, _, ips, types := s.St.EventStats(from, to, 0, limit)
	return 200, map[string]any{"src_ips": ips, "event_types": types}, nil
}

func (s *Server) dashRecent(c *hctx) (int, any, error) {
	items, _ := s.St.ListAlerts(store.AlertQuery{Page: 1, PageSize: 10})
	out := make([]alertView, len(items))
	for i, a := range items {
		out[i] = s.alertView(a)
	}
	return 200, listResp{Items: out}, nil
}

// ---------- rules ----------

type ruleView struct {
	detection.Rule
	Explanation     string     `json:"explanation"`
	AlertCount      int        `json:"alert_count"`
	LastTriggeredAt *time.Time `json:"last_triggered_at"`
}

func (s *Server) ruleView(r detection.Rule) ruleView {
	n, last := s.St.RuleStats(r.ID)
	if r.Conditions == nil {
		r.Conditions = []detection.Condition{}
	}
	return ruleView{r, r.Explain(), n, last}
}

func ruleIssues(r *detection.Rule) error {
	errs := r.Validate()
	if len(errs) == 0 {
		return nil
	}
	is := make([]httpx.FieldIssue, len(errs))
	for i, e := range errs {
		is[i] = httpx.FieldIssue{Field: e.Field, Issue: e.Issue}
	}
	return badMany(is)
}

func ruleSummary(r detection.Rule) map[string]any {
	return map[string]any{"name": r.Name, "version": r.Version, "enabled": r.Enabled, "threshold": r.Threshold,
		"window_seconds": r.WindowSeconds, "severity": r.Severity, "rule_type": r.RuleType, "event_type": r.EventType,
		"aggregation_key": r.AggregationKey, "cooldown_seconds": r.CooldownSeconds, "conditions": len(r.Conditions)}
}

func (s *Server) listRules(c *hctx) (int, any, error) {
	rules := s.St.ListRules(false)
	out := make([]ruleView, len(rules))
	for i, r := range rules {
		out[i] = s.ruleView(r)
	}
	return 200, listResp{Items: out}, nil
}

func (s *Server) getRule(c *hctx) (int, any, error) {
	r, err := s.St.RuleByID(c.r.PathValue("ruleId"))
	if err != nil {
		return 0, nil, errNotFound("Rule")
	}
	return 200, s.ruleView(r), nil
}

func normalizeRule(r *detection.Rule) {
	r.Name, r.EventType = strings.TrimSpace(r.Name), strings.ToLower(strings.TrimSpace(r.EventType))
	if r.RuleType != detection.TypeDistinctCount {
		r.DistinctField = ""
	}
}

func (s *Server) createRule(c *hctx) (int, any, error) {
	r := detection.Rule{Enabled: true, CooldownSeconds: 300}
	if err := c.decode(&r); err != nil {
		return 0, nil, err
	}
	r.ID, r.Version = "", 0
	normalizeRule(&r)
	if err := ruleIssues(&r); err != nil {
		return 0, nil, err
	}
	r.CreatedBy, r.UpdatedBy = c.user.ID, c.user.ID
	saved, err := s.St.SaveRule(r)
	if err != nil {
		return 0, nil, mapStoreErr(err, "A rule with this name")
	}
	s.audit(c, "rule.created", "rule", saved.ID, nil, ruleSummary(saved))
	return 201, s.ruleView(saved), nil
}

func (s *Server) patchRule(c *hctx) (int, any, error) {
	old, err := s.St.RuleByID(c.r.PathValue("ruleId"))
	if err != nil {
		return 0, nil, errNotFound("Rule")
	}
	r := old
	if err := c.decode(&r); err != nil { // fields absent from the body keep their current value
		return 0, nil, err
	}
	r.ID = old.ID
	normalizeRule(&r)
	if err := ruleIssues(&r); err != nil {
		return 0, nil, err
	}
	r.UpdatedBy = c.user.ID
	saved, err := s.St.SaveRule(r)
	if err != nil {
		return 0, nil, mapStoreErr(err, "A rule with this name")
	}
	s.audit(c, "rule.updated", "rule", saved.ID, ruleSummary(old), ruleSummary(saved))
	return 200, s.ruleView(saved), nil
}

func (s *Server) toggleRule(enabled bool) hfn {
	return func(c *hctx) (int, any, error) {
		old, err := s.St.RuleByID(c.r.PathValue("ruleId"))
		if err != nil {
			return 0, nil, errNotFound("Rule")
		}
		if old.Enabled == enabled {
			return 200, s.ruleView(old), nil
		}
		r := old
		r.Enabled, r.UpdatedBy = enabled, c.user.ID
		saved, err := s.St.SaveRule(r)
		if err != nil {
			return 0, nil, err
		}
		action := "rule.disabled"
		if enabled {
			action = "rule.enabled"
		}
		s.audit(c, action, "rule", saved.ID, map[string]any{"enabled": old.Enabled}, map[string]any{"enabled": saved.Enabled, "version": saved.Version})
		return 200, s.ruleView(saved), nil
	}
}

type testGroup struct {
	AggregationValue string   `json:"aggregation_value"`
	Count            int      `json:"count"`
	Fired            bool     `json:"fired"`
	EvidenceEventIDs []string `json:"evidence_event_ids"`
}

// testRule evaluates sample events against a saved rule, or against a draft
// definition when ruleId is "draft". It never creates alerts (FR-DET-008).
func (s *Server) testRule(c *hctx) (int, any, error) {
	var in struct {
		Rule   *detection.Rule   `json:"rule"`
		Events []json.RawMessage `json:"events"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	var r detection.Rule
	if id := c.r.PathValue("ruleId"); id == "draft" || in.Rule != nil {
		if in.Rule == nil {
			return 0, nil, bad("rule", "is required when testing a draft")
		}
		r = *in.Rule
		normalizeRule(&r)
		if err := ruleIssues(&r); err != nil {
			return 0, nil, err
		}
	} else {
		var err error
		if r, err = s.St.RuleByID(id); err != nil {
			return 0, nil, errNotFound("Rule")
		}
	}
	r.ID = "test"
	if n := len(in.Events); n == 0 || n > 1000 {
		return 0, nil, bad("events", "must contain between 1 and 1000 sample events")
	}
	ws, now := detection.NewMemoryWindows(), time.Now().UTC()
	groups, order, matched, invalid := map[string]*testGroup{}, []string{}, 0, []httpx.FieldIssue{}
	for i, raw := range in.Events {
		ev, err := ingest.Normalize(raw, ingest.Source{ID: "rule-test"}, now)
		if err != nil {
			invalid = append(invalid, httpx.FieldIssue{Field: fmt.Sprintf("events[%d]", i), Issue: err.Error()})
			continue
		}
		if !r.Matches(ev) {
			continue
		}
		matched++
		agg := detection.Field(ev, r.AggregationKey)
		if agg == "" {
			continue
		}
		g := groups[agg]
		if g == nil {
			g = &testGroup{AggregationValue: agg, EvidenceEventIDs: []string{}}
			groups[agg] = g
			order = append(order, agg)
		}
		n, d := detection.Observe(&r, ev, ws)
		g.Count = max(g.Count, n)
		if d != nil {
			g.Fired, g.EvidenceEventIDs = true, d.EvidenceIDs
		}
	}
	sort.Strings(order)
	out, fired := make([]testGroup, 0, len(order)), false
	for _, k := range order {
		out = append(out, *groups[k])
		fired = fired || groups[k].Fired
	}
	return 200, map[string]any{"matched": fired, "matching_events": matched, "groups": out, "invalid_events": invalid, "explanation": r.Explain()}, nil
}

// ---------- system & settings ----------

func (s *Server) systemHealth(c *hctx) (int, any, error) {
	st := s.Bus.Stats()
	status := "ok"
	for _, g := range st.Groups {
		if g.Lag > 10000 {
			status = "degraded"
		}
	}
	m := s.Pipe.M
	return 200, map[string]any{
		"status": status, "mode": "all-in-one (in-memory store and bus)", "uptime_seconds": int(time.Since(s.Started).Seconds()),
		"services": []map[string]string{
			{"name": "api", "status": "ok"}, {"name": "ingestion", "status": "ok"},
			{"name": "event-processor", "status": "ok"}, {"name": "detection-worker", "status": "ok"},
		},
		"bus": st,
		"counters": map[string]float64{
			"events_accepted": m.Ingested.Value("accepted"), "events_duplicate": m.Ingested.Value("duplicate"),
			"events_rejected": m.Ingested.Value("rejected"), "events_processed": m.Processed.Sum(),
			"processing_failures": m.Failed.Sum(), "detections": m.Detections.Sum(), "alerts_created": m.AlertsCreated.Sum(),
		},
		"ai":           map[string]any{"enabled": s.aiEnabled.Load(), "provider": s.Provider.Name()},
		"generated_at": time.Now().UTC(),
	}, nil
}

func (s *Server) settingsView() map[string]any {
	return map[string]any{"ai": map[string]any{"enabled": s.aiEnabled.Load(), "viewer_enabled": s.viewerAI.Load(),
		"provider": s.Provider.Name(), "model": s.Cfg.AIModel, "api_key_configured": s.Cfg.AIProviderKey}}
}

func (s *Server) getSettings(c *hctx) (int, any, error) { return 200, s.settingsView(), nil }

func (s *Server) patchSettings(c *hctx) (int, any, error) {
	var in struct {
		AI struct {
			Enabled       *bool `json:"enabled"`
			ViewerEnabled *bool `json:"viewer_enabled"`
		} `json:"ai"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	before := map[string]any{"ai_enabled": s.aiEnabled.Load(), "ai_viewer_enabled": s.viewerAI.Load()}
	if in.AI.Enabled != nil {
		s.aiEnabled.Store(*in.AI.Enabled)
	}
	if in.AI.ViewerEnabled != nil {
		s.viewerAI.Store(*in.AI.ViewerEnabled)
	}
	s.audit(c, "settings.updated", "settings", "ai", before, map[string]any{"ai_enabled": s.aiEnabled.Load(), "ai_viewer_enabled": s.viewerAI.Load()})
	return 200, s.settingsView(), nil
}
