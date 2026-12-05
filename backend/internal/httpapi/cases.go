package httpapi

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/cybershield/cybershield/backend/internal/ai"
	"github.com/cybershield/cybershield/backend/internal/auth"
	"github.com/cybershield/cybershield/backend/internal/domain"
	"github.com/cybershield/cybershield/backend/internal/ingest"
	"github.com/cybershield/cybershield/backend/internal/platform/httpx"
	"github.com/cybershield/cybershield/backend/internal/store"
)

// ---------- views ----------

type alertView struct {
	ID              string             `json:"id"`
	Fingerprint     string             `json:"fingerprint"`
	RuleID          string             `json:"rule_id"`
	RuleName        string             `json:"rule_name"`
	RuleVersion     int                `json:"rule_version"`
	Title           string             `json:"title"`
	Description     string             `json:"description"`
	Severity        domain.Severity    `json:"severity"`
	Status          domain.AlertStatus `json:"status"`
	FirstSeen       time.Time          `json:"first_seen"`
	LastSeen        time.Time          `json:"last_seen"`
	OccurrenceCount int                `json:"occurrence_count"`
	Assignee        *userRef           `json:"assignee"`
	SourceEntities  map[string]any     `json:"source_entities"`
}

func (s *Server) alertView(a store.Alert) alertView {
	return alertView{a.ID, a.Fingerprint, a.RuleID, a.RuleName, a.RuleVersion, a.Title, a.Description, a.Severity, a.Status,
		a.FirstSeen, a.LastSeen, a.OccurrenceCount, s.ref(a.AssigneeID), a.SourceEntities}
}

type noteView struct {
	ID        string    `json:"id"`
	Author    *userRef  `json:"author"`
	Body      string    `json:"body"`
	CreatedAt time.Time `json:"created_at"`
}

func (s *Server) notes(parentType, id string) []noteView {
	out := []noteView{}
	for _, n := range s.St.Notes(parentType, id) {
		out = append(out, noteView{n.ID, s.ref(n.AuthorID), n.Body, n.CreatedAt})
	}
	return out
}

type auditView struct {
	ID         int64          `json:"id"`
	Actor      *userRef       `json:"actor"`
	Action     string         `json:"action"`
	TargetType string         `json:"target_type"`
	TargetID   string         `json:"target_id"`
	Before     map[string]any `json:"before_summary"`
	After      map[string]any `json:"after_summary"`
	CreatedAt  time.Time      `json:"created_at"`
}

func (s *Server) auditViews(q store.AuditQuery) ([]auditView, int) {
	items, total := s.St.ListAudit(q)
	out := make([]auditView, len(items))
	for i, a := range items {
		out[i] = auditView{a.ID, s.ref(a.ActorID), a.Action, a.TargetType, a.TargetID, a.Before, a.After, a.CreatedAt}
	}
	return out, total
}

type incidentView struct {
	ID               string                `json:"id"`
	Title            string                `json:"title"`
	Description      string                `json:"description"`
	Severity         domain.Severity       `json:"severity"`
	Status           domain.IncidentStatus `json:"status"`
	Owner            *userRef              `json:"owner"`
	LinkedAlertCount int                   `json:"linked_alert_count"`
	CreatedAt        time.Time             `json:"created_at"`
	UpdatedAt        time.Time             `json:"updated_at"`
	ResolvedAt       *time.Time            `json:"resolved_at"`
}

func (s *Server) incidentView(i store.Incident) incidentView {
	return incidentView{i.ID, i.Title, i.Description, i.Severity, i.Status, s.ref(i.OwnerID), len(s.St.Links(i.ID, "")), i.CreatedAt, i.UpdatedAt, i.ResolvedAt}
}

// ---------- alerts ----------

func (s *Server) listAlerts(c *hctx) (int, any, error) {
	q := store.AlertQuery{Status: c.q("status"), RuleID: c.q("rule_id"), AssigneeID: c.q("assignee_id"), Q: c.q("q"), Sort: c.q("sort")}
	var err error
	if q.Status != "" && q.Status != "active" && !validAlertStatus(domain.AlertStatus(q.Status)) {
		return 0, nil, bad("status", "must be one of active, new, in_progress, resolved, false_positive")
	}
	if q.Severity, err = c.severity("severity"); err != nil {
		return 0, nil, err
	}
	if q.SrcIP, err = c.ip("src_ip"); err != nil {
		return 0, nil, err
	}
	if q.From, q.To, err = c.timeRange(0); err != nil {
		return 0, nil, err
	}
	if q.Page, q.PageSize, err = c.paging(); err != nil {
		return 0, nil, err
	}
	switch q.Sort {
	case "", "last_seen", "-last_seen", "severity", "-severity":
	default:
		return 0, nil, bad("sort", "must be one of last_seen, -last_seen, severity, -severity")
	}
	items, total := s.St.ListAlerts(q)
	out := make([]alertView, len(items))
	for i, a := range items {
		out[i] = s.alertView(a)
	}
	return 200, listResp{Items: out, Page: &pageInfo{q.Page, q.PageSize, total}}, nil
}

func validAlertStatus(st domain.AlertStatus) bool {
	switch st {
	case domain.AlertNew, domain.AlertInProgress, domain.AlertResolved, domain.AlertFalsePositive:
		return true
	}
	return false
}

func (s *Server) getAlert(c *hctx) (int, any, error) {
	a, err := s.St.AlertByID(c.r.PathValue("alertId"))
	if err != nil {
		return 0, nil, errNotFound("Alert")
	}
	explanation := a.Description
	if r, err := s.St.RuleByID(a.RuleID); err == nil {
		explanation = r.Explain()
	}
	incs := []incidentView{}
	for _, l := range s.St.Links("", a.ID) {
		if inc, err := s.St.IncidentByID(l.IncidentID); err == nil {
			incs = append(incs, s.incidentView(inc))
		}
	}
	history, _ := s.auditViews(store.AuditQuery{TargetType: "alert", TargetID: a.ID, PageSize: 100})
	events := s.St.EventsByIDs(a.EvidenceEventIDs)
	return 200, struct {
		alertView
		MatchedValues    map[string]any `json:"matched_values"`
		RuleExplanation  string         `json:"rule_explanation"`
		EvidenceEventIDs []string       `json:"evidence_event_ids"`
		EvidenceEvents   []ingest.Event `json:"evidence_events"`
		Notes            []noteView     `json:"notes"`
		Incidents        []incidentView `json:"incidents"`
		History          []auditView    `json:"history"`
	}{s.alertView(a), a.MatchedValues, explanation, a.EvidenceEventIDs, events, s.notes("alert", a.ID), incs, history}, nil
}

var errTransition = errors.New("transition")

func (s *Server) patchAlert(c *hctx) (int, any, error) {
	var in struct {
		Status   *domain.AlertStatus `json:"status"`
		Severity *domain.Severity    `json:"severity"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	if in.Status == nil && in.Severity == nil {
		return 0, nil, bad("body", "provide status and/or severity")
	}
	if in.Status != nil && !validAlertStatus(*in.Status) {
		return 0, nil, bad("status", "must be one of new, in_progress, resolved, false_positive")
	}
	if in.Severity != nil && !in.Severity.Valid() {
		return 0, nil, bad("severity", "must be one of critical, high, medium, low, info")
	}
	var before map[string]any
	a, err := s.St.MutateAlert(c.r.PathValue("alertId"), func(a *store.Alert) error {
		before = map[string]any{"status": a.Status, "severity": a.Severity}
		if in.Status != nil && *in.Status != a.Status {
			if !a.Status.CanTransition(*in.Status) {
				return fmt.Errorf("%w: %s → %s", errTransition, a.Status, *in.Status)
			}
			a.Status = *in.Status
		}
		if in.Severity != nil {
			a.Severity = *in.Severity
		}
		return nil
	})
	if errors.Is(err, errTransition) {
		return 0, nil, errConflict("This status change is not allowed (" + strings.TrimPrefix(err.Error(), "transition: ") + ").")
	}
	if err != nil {
		return 0, nil, mapStoreErr(err, "Alert")
	}
	s.audit(c, "alert.updated", "alert", a.ID, before, map[string]any{"status": a.Status, "severity": a.Severity})
	return 200, s.alertView(a), nil
}

func (s *Server) assignAlert(c *hctx) (int, any, error) {
	var in struct {
		AssigneeID *string `json:"assignee_id"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	target := ""
	if in.AssigneeID != nil && *in.AssigneeID != "" {
		u, err := s.St.UserByID(*in.AssigneeID)
		if err != nil || !u.IsActive || !auth.Can(u.Role, auth.PermEditAlerts, auth.Options{}) {
			return 0, nil, bad("assignee_id", "must be an active analyst or admin")
		}
		target = u.ID
	}
	var before string
	a, err := s.St.MutateAlert(c.r.PathValue("alertId"), func(a *store.Alert) error {
		before, a.AssigneeID = a.AssigneeID, target
		return nil
	})
	if err != nil {
		return 0, nil, mapStoreErr(err, "Alert")
	}
	s.audit(c, "alert.assigned", "alert", a.ID, map[string]any{"assignee_id": before}, map[string]any{"assignee_id": target})
	return 200, s.alertView(a), nil
}

func (s *Server) noteHandler(parentType string) hfn {
	return func(c *hctx) (int, any, error) {
		id := c.r.PathValue(parentType + "Id")
		var err error
		if parentType == "alert" {
			_, err = s.St.AlertByID(id)
		} else {
			_, err = s.St.IncidentByID(id)
		}
		if err != nil {
			return 0, nil, errNotFound(strings.ToUpper(parentType[:1]) + parentType[1:])
		}
		var in struct{ Body string }
		if err := c.decode(&in); err != nil {
			return 0, nil, err
		}
		in.Body = strings.TrimSpace(in.Body)
		if in.Body == "" || len(in.Body) > 10000 {
			return 0, nil, bad("body", "is required (max 10000 characters)")
		}
		n := s.St.AddNote(store.Note{ParentType: parentType, ParentID: id, AuthorID: c.user.ID, Body: in.Body})
		s.audit(c, parentType+".note_added", parentType, id, nil, map[string]any{"note_id": n.ID, "length": len(n.Body)})
		return 201, noteView{n.ID, s.ref(n.AuthorID), n.Body, n.CreatedAt}, nil
	}
}

func (s *Server) link(c *hctx, incidentID string, alertIDs []string) error {
	for _, aid := range alertIDs {
		added, err := s.St.LinkAlert(incidentID, aid, c.user.ID)
		if err != nil {
			return bad("alert_ids", "alert or incident not found: "+aid)
		}
		if added {
			s.audit(c, "incident.alert_linked", "incident", incidentID, nil, map[string]any{"alert_id": aid})
			s.audit(c, "alert.linked_to_incident", "alert", aid, nil, map[string]any{"incident_id": incidentID})
		}
	}
	return nil
}

func (s *Server) linkFromAlert(c *hctx) (int, any, error) {
	var in struct {
		IncidentID string `json:"incident_id"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	if _, err := s.St.AlertByID(c.r.PathValue("alertId")); err != nil {
		return 0, nil, errNotFound("Alert")
	}
	if _, err := s.St.IncidentByID(in.IncidentID); err != nil {
		return 0, nil, bad("incident_id", "incident not found")
	}
	return 204, nil, s.link(c, in.IncidentID, []string{c.r.PathValue("alertId")})
}

// ---------- incidents ----------

func validIncidentStatus(st domain.IncidentStatus) bool {
	switch st {
	case domain.IncOpen, domain.IncInvestigating, domain.IncContained, domain.IncResolved, domain.IncClosed:
		return true
	}
	return false
}

func (s *Server) listIncidents(c *hctx) (int, any, error) {
	q := store.IncidentQuery{Status: c.q("status"), OwnerID: c.q("owner_id")}
	var err error
	if q.Status != "" && !validIncidentStatus(domain.IncidentStatus(q.Status)) {
		return 0, nil, bad("status", "is not a valid incident status")
	}
	if q.Severity, err = c.severity("severity"); err != nil {
		return 0, nil, err
	}
	if q.Page, q.PageSize, err = c.paging(); err != nil {
		return 0, nil, err
	}
	items, total := s.St.ListIncidents(q)
	out := make([]incidentView, len(items))
	for i, x := range items {
		out[i] = s.incidentView(x)
	}
	return 200, listResp{Items: out, Page: &pageInfo{q.Page, q.PageSize, total}}, nil
}

func (s *Server) createIncident(c *hctx) (int, any, error) {
	var in struct {
		Title, Description string
		Severity           domain.Severity `json:"severity"`
		OwnerID            string          `json:"owner_id"`
		AlertIDs           []string        `json:"alert_ids"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	var is []httpx.FieldIssue
	in.Title = strings.TrimSpace(in.Title)
	if in.Title == "" || len(in.Title) > 200 {
		is = append(is, httpx.FieldIssue{Field: "title", Issue: "is required (max 200 characters)"})
	}
	if len(in.Description) > 10000 {
		is = append(is, httpx.FieldIssue{Field: "description", Issue: "must be at most 10000 characters"})
	}
	if !in.Severity.Valid() {
		is = append(is, httpx.FieldIssue{Field: "severity", Issue: "must be one of critical, high, medium, low, info"})
	}
	if in.OwnerID == "" {
		in.OwnerID = c.user.ID
	} else if u, err := s.St.UserByID(in.OwnerID); err != nil || !u.IsActive {
		is = append(is, httpx.FieldIssue{Field: "owner_id", Issue: "must be an active user"})
	}
	for _, id := range in.AlertIDs {
		if _, err := s.St.AlertByID(id); err != nil {
			is = append(is, httpx.FieldIssue{Field: "alert_ids", Issue: "alert not found: " + id})
		}
	}
	if len(is) > 0 {
		return 0, nil, badMany(is)
	}
	inc := s.St.CreateIncident(store.Incident{Title: in.Title, Description: in.Description, Severity: in.Severity,
		Status: domain.IncOpen, OwnerID: in.OwnerID, CreatedBy: c.user.ID})
	s.audit(c, "incident.created", "incident", inc.ID, nil, map[string]any{"title": inc.Title, "severity": inc.Severity, "status": inc.Status})
	if err := s.link(c, inc.ID, in.AlertIDs); err != nil {
		return 0, nil, err
	}
	return 201, s.incidentView(inc), nil
}

type timelineItem struct {
	TS      time.Time `json:"ts"`
	Kind    string    `json:"kind"` // event | alert | note | status_change | link
	RefID   string    `json:"ref_id"`
	Summary string    `json:"summary"`
}

func (s *Server) incidentAlerts(id string) []store.Alert {
	var out []store.Alert
	for _, l := range s.St.Links(id, "") {
		if a, err := s.St.AlertByID(l.AlertID); err == nil {
			out = append(out, a)
		}
	}
	return out
}

// timeline merges evidence events, alerts, links, notes and status changes (FR-INC-005).
func (s *Server) timeline(inc store.Incident) []timelineItem {
	tl := []timelineItem{{inc.CreatedAt, "status_change", inc.ID, "Incident opened"}}
	for _, l := range s.St.Links(inc.ID, "") {
		a, err := s.St.AlertByID(l.AlertID)
		if err != nil {
			continue
		}
		tl = append(tl, timelineItem{a.FirstSeen, "alert", a.ID, "Alert first seen: " + a.Title},
			timelineItem{l.LinkedAt, "link", a.ID, "Alert linked to incident: " + a.Title})
		evs := s.St.EventsByIDs(a.EvidenceEventIDs)
		if len(evs) > 25 { // keep the timeline readable: first and last evidence events
			evs = append(evs[:12:12], evs[len(evs)-12:]...)
		}
		for _, e := range evs {
			tl = append(tl, timelineItem{e.OccurredAt, "event", e.EventID, strings.TrimSpace(e.EventType + " " + e.SrcIP + " " + e.Username)})
		}
	}
	for _, n := range s.St.Notes("incident", inc.ID) {
		who := "unknown"
		if r := s.ref(n.AuthorID); r != nil {
			who = r.DisplayName
		}
		tl = append(tl, timelineItem{n.CreatedAt, "note", n.ID, "Note by " + who})
	}
	hist, _ := s.St.ListAudit(store.AuditQuery{TargetType: "incident", TargetID: inc.ID, Action: "incident.updated", PageSize: 200})
	for _, h := range hist {
		if h.Before["status"] != h.After["status"] {
			tl = append(tl, timelineItem{h.CreatedAt, "status_change", inc.ID, fmt.Sprintf("Status changed: %v → %v", h.Before["status"], h.After["status"])})
		}
	}
	sort.SliceStable(tl, func(i, j int) bool { return tl[i].TS.Before(tl[j].TS) })
	return tl
}

func (s *Server) getIncident(c *hctx) (int, any, error) {
	inc, err := s.St.IncidentByID(c.r.PathValue("incidentId"))
	if err != nil {
		return 0, nil, errNotFound("Incident")
	}
	alerts := []alertView{}
	for _, a := range s.incidentAlerts(inc.ID) {
		alerts = append(alerts, s.alertView(a))
	}
	history, _ := s.auditViews(store.AuditQuery{TargetType: "incident", TargetID: inc.ID, PageSize: 100})
	return 200, struct {
		incidentView
		Alerts   []alertView    `json:"alerts"`
		Notes    []noteView     `json:"notes"`
		Timeline []timelineItem `json:"timeline"`
		History  []auditView    `json:"history"`
	}{s.incidentView(inc), alerts, s.notes("incident", inc.ID), s.timeline(inc), history}, nil
}

func (s *Server) patchIncident(c *hctx) (int, any, error) {
	var in struct {
		Title, Description *string
		Severity           *domain.Severity       `json:"severity"`
		Status             *domain.IncidentStatus `json:"status"`
		OwnerID            *string                `json:"owner_id"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	if in.Title != nil {
		if t := strings.TrimSpace(*in.Title); t == "" || len(t) > 200 {
			return 0, nil, bad("title", "is required (max 200 characters)")
		}
	}
	if in.Description != nil && len(*in.Description) > 10000 {
		return 0, nil, bad("description", "must be at most 10000 characters")
	}
	if in.Severity != nil && !in.Severity.Valid() {
		return 0, nil, bad("severity", "must be one of critical, high, medium, low, info")
	}
	if in.Status != nil && !validIncidentStatus(*in.Status) {
		return 0, nil, bad("status", "is not a valid incident status")
	}
	if in.OwnerID != nil && *in.OwnerID != "" {
		if u, err := s.St.UserByID(*in.OwnerID); err != nil || !u.IsActive {
			return 0, nil, bad("owner_id", "must be an active user")
		}
	}
	sum := func(i *store.Incident) map[string]any {
		return map[string]any{"title": i.Title, "severity": i.Severity, "status": i.Status, "owner_id": i.OwnerID}
	}
	var before map[string]any
	inc, err := s.St.MutateIncident(c.r.PathValue("incidentId"), func(i *store.Incident) error {
		before = sum(i)
		if in.Status != nil && *in.Status != i.Status {
			if !i.Status.CanTransition(*in.Status) {
				return fmt.Errorf("%w: %s → %s", errTransition, i.Status, *in.Status)
			}
			i.Status = *in.Status
			if i.Status == domain.IncResolved {
				now := time.Now().UTC()
				i.ResolvedAt = &now
			} else if i.Status == domain.IncInvestigating {
				i.ResolvedAt = nil
			}
		}
		if in.Title != nil {
			i.Title = strings.TrimSpace(*in.Title)
		}
		if in.Description != nil {
			i.Description = *in.Description
		}
		if in.Severity != nil {
			i.Severity = *in.Severity
		}
		if in.OwnerID != nil {
			i.OwnerID = *in.OwnerID
		}
		return nil
	})
	if errors.Is(err, errTransition) {
		return 0, nil, errConflict("This status change is not allowed (" + strings.TrimPrefix(err.Error(), "transition: ") + ").")
	}
	if err != nil {
		return 0, nil, mapStoreErr(err, "Incident")
	}
	s.audit(c, "incident.updated", "incident", inc.ID, before, sum(&inc))
	return 200, s.incidentView(inc), nil
}

func (s *Server) linkAlerts(c *hctx) (int, any, error) {
	var in struct {
		AlertIDs []string `json:"alert_ids"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	if len(in.AlertIDs) == 0 || len(in.AlertIDs) > 100 {
		return 0, nil, bad("alert_ids", "must contain between 1 and 100 alert IDs")
	}
	if _, err := s.St.IncidentByID(c.r.PathValue("incidentId")); err != nil {
		return 0, nil, errNotFound("Incident")
	}
	return 204, nil, s.link(c, c.r.PathValue("incidentId"), in.AlertIDs)
}

func (s *Server) unlinkAlert(c *hctx) (int, any, error) {
	inc, aid := c.r.PathValue("incidentId"), c.r.PathValue("alertId")
	if !s.St.UnlinkAlert(inc, aid) {
		return 0, nil, errNotFound("Link")
	}
	s.audit(c, "incident.alert_unlinked", "incident", inc, map[string]any{"alert_id": aid}, nil)
	return 204, nil, nil
}

// ---------- audit ----------

func (s *Server) listAudit(c *hctx) (int, any, error) {
	q := store.AuditQuery{ActorID: c.q("actor_id"), Action: c.q("action"), TargetType: c.q("target_type"), TargetID: c.q("target_id")}
	var err error
	if q.From, q.To, err = c.timeRange(0); err != nil {
		return 0, nil, err
	}
	if q.Page, q.PageSize, err = c.paging(); err != nil {
		return 0, nil, err
	}
	items, total := s.auditViews(q)
	return 200, listResp{Items: items, Page: &pageInfo{q.Page, q.PageSize, total}}, nil
}

// ---------- AI Copilot ----------

const maxAIEvents = 40 // bounds context size (PRD §10.4)

func (s *Server) alertCtx(a store.Alert) (ai.AlertCtx, []ai.EventCtx) {
	expl := a.Description
	if r, err := s.St.RuleByID(a.RuleID); err == nil {
		expl = r.Explain()
	}
	ac := ai.AlertCtx{ID: a.ID, Title: a.Title, Rule: a.RuleName, RuleExplanation: expl, Severity: string(a.Severity), Status: string(a.Status),
		FirstSeen: a.FirstSeen, LastSeen: a.LastSeen, Count: a.OccurrenceCount, Entities: a.SourceEntities, Matched: a.MatchedValues}
	evs := s.St.EventsByIDs(a.EvidenceEventIDs)
	if len(evs) > maxAIEvents {
		evs = evs[len(evs)-maxAIEvents:]
	}
	out := make([]ai.EventCtx, len(evs))
	for i, e := range evs {
		msg := e.Message
		if len(msg) > 300 {
			msg = msg[:300]
		}
		out[i] = ai.EventCtx{ID: e.EventID, Type: e.EventType, At: e.OccurredAt, SrcIP: e.SrcIP, DstIP: e.DstIP, DstPort: e.DstPort,
			Username: e.Username, Action: e.Action, Message: ai.Mask(msg)}
	}
	return ac, out
}

// runAI enforces the kill switch and rate limit, calls the provider with a
// timeout, validates the answer against the supplied context, stores the
// exchange and writes a metadata-only audit record (FR-AUD-001, FR-AI-010).
func (s *Server) runAI(c *hctx, req ai.Request, ctxType, ctxID, convID string) (ai.Answer, error) {
	if !s.aiEnabled.Load() {
		return ai.Answer{}, httpx.NewError(http.StatusServiceUnavailable, "AI_DISABLED", "AI features are disabled by an administrator.")
	}
	if ok, wait := s.aiLim.Allow(c.user.ID); !ok {
		c.w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
		return ai.Answer{}, httpx.NewError(http.StatusTooManyRequests, httpx.CodeRateLimited, "AI request limit reached. Try again in a minute.")
	}
	query := req.Question
	for _, a := range req.Context.Alerts {
		query += " " + a.Rule + " " + a.Title
	}
	req.Context.Knowledge = s.KB.Search(query, 2)
	ctx, cancel := context.WithTimeout(c.r.Context(), s.Cfg.AITimeout)
	defer cancel()
	ans, err := s.Provider.Generate(ctx, req)
	if err != nil {
		s.Log.Warn("ai provider error", "provider", s.Provider.Name(), "error", err.Error())
		s.audit(c, "ai.request_failed", ctxType, ctxID, nil, map[string]any{"task": req.Task, "provider": s.Provider.Name()})
		return ai.Answer{}, httpx.NewError(http.StatusServiceUnavailable, "AI_PROVIDER_UNAVAILABLE", "The AI provider is unavailable or timed out. Try again.")
	}
	ans = ai.Sanitize(ans, req.Context)

	conv := store.Conversation{ID: convID, UserID: c.user.ID, ContextType: ctxType, ContextID: ctxID, Title: req.Task}
	if convID != "" {
		old, err := s.St.ConversationByID(convID)
		if err != nil || old.UserID != c.user.ID { // conversations are private to their owner
			conv.ID = ""
		} else {
			conv = old
		}
	}
	conv = s.St.SaveConversation(conv)
	ans.ConversationID = conv.ID
	if req.Question != "" {
		s.St.AddAIMessage(store.AIMessage{ConversationID: conv.ID, Role: "user", Content: ai.Mask(req.Question)})
	}
	s.St.AddAIMessage(store.AIMessage{ConversationID: conv.ID, Role: "assistant", Content: ans.Summary, EvidenceRefs: ans.EvidenceRefs, ModelMetadata: ans.Model})
	s.audit(c, "ai.request", ctxType, ctxID, nil, map[string]any{"task": req.Task, "provider": ans.Model.Provider, "model": ans.Model.Name,
		"input_tokens": ans.Model.InputTokens, "output_tokens": ans.Model.OutputTokens, "evidence_refs": len(ans.EvidenceRefs)})
	return ans, nil
}

func (s *Server) aiAlert(c *hctx) (int, any, error) {
	a, err := s.St.AlertByID(c.r.PathValue("alertId"))
	if err != nil {
		return 0, nil, errNotFound("Alert")
	}
	ac, evs := s.alertCtx(a)
	ans, err := s.runAI(c, ai.Request{Task: "summarize_alert", Context: ai.Context{Alerts: []ai.AlertCtx{ac}, Events: evs}}, "alert", a.ID, "")
	return 200, ans, err
}

func (s *Server) incidentCtx(inc store.Incident) ai.Context {
	ctx := ai.Context{Incident: &ai.IncidentCtx{ID: inc.ID, Title: inc.Title, Description: ai.Mask(inc.Description), Severity: string(inc.Severity), Status: string(inc.Status)}}
	for _, n := range s.St.Notes("incident", inc.ID) {
		ctx.Incident.Notes = append(ctx.Incident.Notes, ai.Mask(n.Body))
	}
	alerts := s.incidentAlerts(inc.ID)
	per := maxAIEvents
	if len(alerts) > 0 {
		per = max(5, maxAIEvents/len(alerts))
	}
	for _, a := range alerts {
		ac, evs := s.alertCtx(a)
		if len(evs) > per {
			evs = evs[len(evs)-per:]
		}
		ctx.Alerts, ctx.Events = append(ctx.Alerts, ac), append(ctx.Events, evs...)
	}
	sort.SliceStable(ctx.Events, func(i, j int) bool { return ctx.Events[i].At.Before(ctx.Events[j].At) })
	return ctx
}

func (s *Server) aiIncident(task string) hfn {
	return func(c *hctx) (int, any, error) {
		inc, err := s.St.IncidentByID(c.r.PathValue("incidentId"))
		if err != nil {
			return 0, nil, errNotFound("Incident")
		}
		ans, err := s.runAI(c, ai.Request{Task: task, Context: s.incidentCtx(inc)}, "incident", inc.ID, "")
		if err != nil {
			return 0, nil, err
		}
		if task == "incident_report" {
			ans.ReportMarkdown = s.reportMarkdown(inc, ans)
		}
		return 200, ans, nil
	}
}

func (s *Server) reportMarkdown(inc store.Incident, a ai.Answer) string {
	var b strings.Builder
	list := func(title string, xs []string) {
		b.WriteString("\n## " + title + "\n")
		if len(xs) == 0 {
			b.WriteString("- None recorded.\n")
		}
		for _, x := range xs {
			b.WriteString("- " + x + "\n")
		}
	}
	fmt.Fprintf(&b, "# Incident report: %s\n\n> %s Draft generated %s by %s/%s.\n\n", inc.Title, ai.Notice, time.Now().UTC().Format(time.RFC3339), a.Model.Provider, a.Model.Name)
	fmt.Fprintf(&b, "- **Incident ID:** %s\n- **Severity:** %s\n- **Status:** %s\n- **Opened:** %s\n", inc.ID, inc.Severity, inc.Status, inc.CreatedAt.Format(time.RFC3339))
	b.WriteString("\n## Summary\n" + a.Summary + "\n")
	b.WriteString("\n## Timeline (UTC)\n")
	for _, t := range s.timeline(inc) {
		fmt.Fprintf(&b, "- %s — %s (`%s`)\n", t.TS.Format(time.RFC3339), t.Summary, t.RefID)
	}
	list("Confirmed evidence", a.ConfirmedEvidence)
	list("Impact hypothesis (unconfirmed)", a.PossibleInterpretation)
	list("Recommended investigation", a.RecommendedSteps)
	list("Missing information / uncertainty", a.Uncertainty)
	b.WriteString("\n## Evidence references\n")
	for _, r := range a.EvidenceRefs {
		fmt.Fprintf(&b, "- %s `%s` %s\n", r.Type, r.ID, r.Label)
	}
	b.WriteString("\nNo automated response action was taken by this platform.\n")
	return b.String()
}

func (s *Server) aiChat(c *hctx) (int, any, error) {
	var in struct {
		ConversationID string `json:"conversation_id"`
		ContextType    string `json:"context_type"`
		ContextID      string `json:"context_id"`
		Message        string `json:"message"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	in.Message = strings.TrimSpace(in.Message)
	if in.Message == "" || len(in.Message) > 4000 {
		return 0, nil, bad("message", "is required (max 4000 characters)")
	}
	req := ai.Request{Task: "chat", Question: in.Message}
	// Context is loaded server-side from records this user may read; the
	// client only names the record (FR-AI-001).
	switch in.ContextType {
	case "alert":
		a, err := s.St.AlertByID(in.ContextID)
		if err != nil {
			return 0, nil, bad("context_id", "alert not found")
		}
		ac, evs := s.alertCtx(a)
		req.Context = ai.Context{Alerts: []ai.AlertCtx{ac}, Events: evs}
	case "incident":
		inc, err := s.St.IncidentByID(in.ContextID)
		if err != nil {
			return 0, nil, bad("context_id", "incident not found")
		}
		req.Context = s.incidentCtx(inc)
	case "event":
		e, err := s.St.EventByID(in.ContextID)
		if err != nil {
			return 0, nil, bad("context_id", "event not found")
		}
		req.Context = ai.Context{Events: []ai.EventCtx{{ID: e.EventID, Type: e.EventType, At: e.OccurredAt, SrcIP: e.SrcIP, DstIP: e.DstIP,
			DstPort: e.DstPort, Username: e.Username, Action: e.Action, Message: ai.Mask(e.Message)}}}
	case "", "none":
		in.ContextType, in.ContextID = "none", ""
	default:
		return 0, nil, bad("context_type", "must be one of alert, incident, event, none")
	}
	ans, err := s.runAI(c, req, in.ContextType, in.ContextID, in.ConversationID)
	return 200, ans, err
}

func (s *Server) aiDeleteConversation(c *hctx) (int, any, error) {
	conv, err := s.St.ConversationByID(c.r.PathValue("conversationId"))
	if err != nil || conv.UserID != c.user.ID {
		return 0, nil, errNotFound("Conversation")
	}
	s.St.DeleteConversation(conv.ID)
	return 204, nil, nil
}
