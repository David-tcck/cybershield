package store

import (
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/cybershield/cybershield/backend/internal/detection"
	"github.com/cybershield/cybershield/backend/internal/ingest"
)

// Memory is a thread-safe in-memory store. Data is lost on restart.
type Memory struct {
	mu        sync.RWMutex
	users     map[string]*User
	sessions  map[string]*Session
	sources   map[string]*DataSource
	rules     map[string]*detection.Rule
	ruleVers  map[string][]detection.Rule
	alerts    map[string]*Alert
	incidents map[string]*Incident
	links     []IncidentLink
	notes     []Note
	audit     []AuditLog
	events    map[string]*ingest.Event
	eventList []*ingest.Event
	convs     map[string]*Conversation
	msgs      []AIMessage
	maxEvents int
	now       func() time.Time
}

// NewMemory creates an empty store keeping at most maxEvents events (oldest evicted).
func NewMemory(maxEvents int) *Memory {
	if maxEvents <= 0 {
		maxEvents = 200_000
	}
	return &Memory{users: map[string]*User{}, sessions: map[string]*Session{}, sources: map[string]*DataSource{},
		rules: map[string]*detection.Rule{}, ruleVers: map[string][]detection.Rule{}, alerts: map[string]*Alert{},
		incidents: map[string]*Incident{}, events: map[string]*ingest.Event{}, convs: map[string]*Conversation{},
		maxEvents: maxEvents, now: func() time.Time { return time.Now().UTC() }}
}

func page[T any](xs []T, p, size int) []T {
	if size <= 0 {
		size = 50
	}
	if p <= 0 {
		p = 1
	}
	lo := (p - 1) * size
	if lo >= len(xs) {
		return []T{}
	}
	return xs[lo:min(lo+size, len(xs))]
}

// ---------- users & sessions ----------

func (m *Memory) CreateUser(u User) (User, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	u.Email = strings.ToLower(strings.TrimSpace(u.Email))
	for _, x := range m.users {
		if x.Email == u.Email {
			return User{}, ErrConflict
		}
	}
	if u.ID == "" {
		u.ID = NewID()
	}
	u.CreatedAt, u.UpdatedAt = m.now(), m.now()
	m.users[u.ID] = &u
	return u, nil
}

func (m *Memory) UserByID(id string) (User, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if u, ok := m.users[id]; ok {
		return *u, nil
	}
	return User{}, ErrNotFound
}

func (m *Memory) UserByEmail(email string) (User, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	email = strings.ToLower(strings.TrimSpace(email))
	for _, u := range m.users {
		if u.Email == email {
			return *u, nil
		}
	}
	return User{}, ErrNotFound
}

func (m *Memory) ListUsers() []User {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := make([]User, 0, len(m.users))
	for _, u := range m.users {
		out = append(out, *u)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Email < out[j].Email })
	return out
}

func (m *Memory) UpdateUser(u User) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, ok := m.users[u.ID]; !ok {
		return ErrNotFound
	}
	u.UpdatedAt = m.now()
	m.users[u.ID] = &u
	if !u.IsActive { // deactivation ends every session immediately
		for id, s := range m.sessions {
			if s.UserID == u.ID {
				delete(m.sessions, id)
			}
		}
	}
	return nil
}

func (m *Memory) PutSession(s Session) {
	m.mu.Lock()
	defer m.mu.Unlock()
	now := m.now()
	for id, x := range m.sessions {
		if now.After(x.ExpiresAt) {
			delete(m.sessions, id)
		}
	}
	m.sessions[s.ID] = &s
}

func (m *Memory) SessionByID(id string) (Session, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if s, ok := m.sessions[id]; ok && m.now().Before(s.ExpiresAt) {
		return *s, nil
	}
	return Session{}, ErrNotFound
}

func (m *Memory) DeleteSession(id string) {
	m.mu.Lock()
	delete(m.sessions, id)
	m.mu.Unlock()
}

// ---------- data sources ----------

func (m *Memory) CreateSource(s DataSource) DataSource {
	m.mu.Lock()
	defer m.mu.Unlock()
	s.ID = NewID()
	s.Status = "active"
	s.CreatedAt, s.UpdatedAt = m.now(), m.now()
	m.sources[s.ID] = &s
	return s
}

func (m *Memory) SourceByID(id string) (DataSource, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if s, ok := m.sources[id]; ok {
		return *s, nil
	}
	return DataSource{}, ErrNotFound
}

func (m *Memory) SourceByTokenHash(h string) (DataSource, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	for _, s := range m.sources {
		if s.TokenHash != "" && s.TokenHash == h && s.Status == "active" {
			return *s, nil
		}
	}
	return DataSource{}, ErrNotFound
}

func (m *Memory) ListSources() []DataSource {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := make([]DataSource, 0, len(m.sources))
	for _, s := range m.sources {
		out = append(out, *s)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].CreatedAt.Before(out[j].CreatedAt) })
	return out
}

// MutateSource applies fn under the lock.
func (m *Memory) MutateSource(id string, fn func(*DataSource)) (DataSource, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	s, ok := m.sources[id]
	if !ok {
		return DataSource{}, ErrNotFound
	}
	fn(s)
	s.UpdatedAt = m.now()
	return *s, nil
}

// ---------- rules ----------

func (m *Memory) SaveRule(r detection.Rule) (detection.Rule, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	for _, x := range m.rules {
		if strings.EqualFold(x.Name, r.Name) && x.ID != r.ID {
			return detection.Rule{}, ErrConflict
		}
	}
	now := m.now()
	if r.ID == "" {
		r.ID, r.Version, r.CreatedAt = NewID(), 1, now
	} else {
		old, ok := m.rules[r.ID]
		if !ok {
			return detection.Rule{}, ErrNotFound
		}
		r.Version, r.CreatedAt, r.CreatedBy = old.Version+1, old.CreatedAt, old.CreatedBy
	}
	r.UpdatedAt = now
	m.rules[r.ID] = &r
	m.ruleVers[r.ID] = append(m.ruleVers[r.ID], r)
	return r, nil
}

func (m *Memory) RuleByID(id string) (detection.Rule, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if r, ok := m.rules[id]; ok {
		return *r, nil
	}
	return detection.Rule{}, ErrNotFound
}

func (m *Memory) ListRules(enabledOnly bool) []detection.Rule {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := make([]detection.Rule, 0, len(m.rules))
	for _, r := range m.rules {
		if !enabledOnly || r.Enabled {
			out = append(out, *r)
		}
	}
	sort.Slice(out, func(i, j int) bool {
		return out[i].CreatedAt.Before(out[j].CreatedAt) || (out[i].CreatedAt.Equal(out[j].CreatedAt) && out[i].Name < out[j].Name)
	})
	return out
}

// RuleStats returns alert count and last trigger time for a rule.
func (m *Memory) RuleStats(ruleID string) (count int, last *time.Time) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	for _, a := range m.alerts {
		if a.RuleID == ruleID {
			count++
			if last == nil || a.LastSeen.After(*last) {
				t := a.LastSeen
				last = &t
			}
		}
	}
	return
}

// ---------- alerts ----------

func cloneAlert(a *Alert) Alert {
	c := *a
	c.EvidenceEventIDs = append([]string(nil), a.EvidenceEventIDs...)
	return c
}

// UpsertAlert atomically updates the open alert with this fingerprint, or
// creates one via create() when allowCreate() permits (cooldown check).
// It returns (alert, created, ok); ok=false means suppressed by cooldown.
func (m *Memory) UpsertAlert(fp string, update func(*Alert), allowCreate func() bool, create func() Alert) (Alert, bool, bool) {
	m.mu.Lock()
	defer m.mu.Unlock()
	for _, a := range m.alerts {
		if a.Fingerprint == fp && a.Open() {
			update(a)
			a.UpdatedAt = m.now()
			return cloneAlert(a), false, true
		}
	}
	if !allowCreate() {
		return Alert{}, false, false
	}
	a := create()
	a.ID, a.Fingerprint = NewID(), fp
	a.CreatedAt, a.UpdatedAt = m.now(), m.now()
	m.alerts[a.ID] = &a
	return cloneAlert(&a), true, true
}

func (m *Memory) AlertByID(id string) (Alert, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if a, ok := m.alerts[id]; ok {
		return cloneAlert(a), nil
	}
	return Alert{}, ErrNotFound
}

// MutateAlert applies fn under the lock; fn may return an error to abort.
func (m *Memory) MutateAlert(id string, fn func(*Alert) error) (Alert, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	a, ok := m.alerts[id]
	if !ok {
		return Alert{}, ErrNotFound
	}
	c := cloneAlert(a)
	if err := fn(&c); err != nil {
		return Alert{}, err
	}
	c.UpdatedAt = m.now()
	m.alerts[id] = &c
	return cloneAlert(&c), nil
}

func (m *Memory) ListAlerts(q AlertQuery) ([]Alert, int) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var out []Alert
	needle := strings.ToLower(q.Q)
	for _, a := range m.alerts {
		switch {
		case q.Status == "active" && !a.Open(),
			q.Status != "" && q.Status != "active" && string(a.Status) != q.Status,
			q.Severity != "" && string(a.Severity) != q.Severity,
			q.RuleID != "" && a.RuleID != q.RuleID,
			q.AssigneeID == "none" && a.AssigneeID != "",
			q.AssigneeID != "" && q.AssigneeID != "none" && a.AssigneeID != q.AssigneeID,
			q.SrcIP != "" && a.SourceEntities["src_ip"] != q.SrcIP,
			!q.From.IsZero() && a.LastSeen.Before(q.From),
			!q.To.IsZero() && a.FirstSeen.After(q.To),
			needle != "" && !strings.Contains(strings.ToLower(a.Title+" "+a.Description+" "+a.RuleName), needle):
			continue
		}
		out = append(out, cloneAlert(a))
	}
	sort.Slice(out, func(i, j int) bool {
		a, b := out[i], out[j]
		switch q.Sort {
		case "last_seen":
			return a.LastSeen.Before(b.LastSeen)
		case "severity":
			if a.Severity != b.Severity {
				return a.Severity.Rank() < b.Severity.Rank()
			}
		case "-severity":
			if a.Severity != b.Severity {
				return a.Severity.Rank() > b.Severity.Rank()
			}
		}
		if !a.LastSeen.Equal(b.LastSeen) {
			return a.LastSeen.After(b.LastSeen)
		}
		return a.ID < b.ID // stable pagination
	})
	return page(out, q.Page, q.PageSize), len(out)
}

// AlertCounts returns open alerts grouped by severity.
func (m *Memory) AlertCounts() map[string]int {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := map[string]int{}
	for _, a := range m.alerts {
		if a.Open() {
			out[string(a.Severity)]++
		}
	}
	return out
}

func (m *Memory) AlertsForEvent(eventID string) []Alert {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var out []Alert
	for _, a := range m.alerts {
		for _, id := range a.EvidenceEventIDs {
			if id == eventID {
				out = append(out, cloneAlert(a))
				break
			}
		}
	}
	return out
}

// ---------- incidents ----------

func (m *Memory) CreateIncident(i Incident) Incident {
	m.mu.Lock()
	defer m.mu.Unlock()
	i.ID = NewID()
	i.CreatedAt, i.UpdatedAt = m.now(), m.now()
	m.incidents[i.ID] = &i
	return i
}

func (m *Memory) IncidentByID(id string) (Incident, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if i, ok := m.incidents[id]; ok {
		return *i, nil
	}
	return Incident{}, ErrNotFound
}

func (m *Memory) MutateIncident(id string, fn func(*Incident) error) (Incident, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	i, ok := m.incidents[id]
	if !ok {
		return Incident{}, ErrNotFound
	}
	c := *i
	if err := fn(&c); err != nil {
		return Incident{}, err
	}
	c.UpdatedAt = m.now()
	m.incidents[id] = &c
	return c, nil
}

func (m *Memory) ListIncidents(q IncidentQuery) ([]Incident, int) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var out []Incident
	for _, i := range m.incidents {
		if (q.Status != "" && string(i.Status) != q.Status) || (q.Severity != "" && string(i.Severity) != q.Severity) || (q.OwnerID != "" && i.OwnerID != q.OwnerID) {
			continue
		}
		out = append(out, *i)
	}
	sort.Slice(out, func(a, b int) bool {
		if !out[a].UpdatedAt.Equal(out[b].UpdatedAt) {
			return out[a].UpdatedAt.After(out[b].UpdatedAt)
		}
		return out[a].ID < out[b].ID
	})
	return page(out, q.Page, q.PageSize), len(out)
}

func (m *Memory) IncidentCounts() map[string]int {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := map[string]int{}
	for _, i := range m.incidents {
		out[string(i.Status)]++
	}
	return out
}

// LinkAlert links an alert to an incident; returns false when already linked.
func (m *Memory) LinkAlert(incidentID, alertID, by string) (bool, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, ok := m.incidents[incidentID]; !ok {
		return false, ErrNotFound
	}
	if _, ok := m.alerts[alertID]; !ok {
		return false, ErrNotFound
	}
	for _, l := range m.links {
		if l.IncidentID == incidentID && l.AlertID == alertID {
			return false, nil
		}
	}
	m.links = append(m.links, IncidentLink{incidentID, alertID, by, m.now()})
	m.incidents[incidentID].UpdatedAt = m.now()
	return true, nil
}

func (m *Memory) UnlinkAlert(incidentID, alertID string) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	for i, l := range m.links {
		if l.IncidentID == incidentID && l.AlertID == alertID {
			m.links = append(m.links[:i:i], m.links[i+1:]...)
			return true
		}
	}
	return false
}

// Links returns links filtered by incident and/or alert ("" = any).
func (m *Memory) Links(incidentID, alertID string) []IncidentLink {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var out []IncidentLink
	for _, l := range m.links {
		if (incidentID == "" || l.IncidentID == incidentID) && (alertID == "" || l.AlertID == alertID) {
			out = append(out, l)
		}
	}
	return out
}

// ---------- notes & audit ----------

func (m *Memory) AddNote(n Note) Note {
	m.mu.Lock()
	defer m.mu.Unlock()
	n.ID, n.CreatedAt = NewID(), m.now()
	m.notes = append(m.notes, n)
	return n
}

func (m *Memory) Notes(parentType, parentID string) []Note {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := []Note{}
	for _, n := range m.notes {
		if n.ParentType == parentType && n.ParentID == parentID {
			out = append(out, n)
		}
	}
	return out
}

// AddAudit appends an audit record. There is intentionally no update or
// delete method (FR-AUD-003).
func (m *Memory) AddAudit(a AuditLog) {
	m.mu.Lock()
	defer m.mu.Unlock()
	a.ID, a.CreatedAt = int64(len(m.audit)+1), m.now()
	m.audit = append(m.audit, a)
}

func (m *Memory) ListAudit(q AuditQuery) ([]AuditLog, int) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var out []AuditLog
	for i := len(m.audit) - 1; i >= 0; i-- {
		a := m.audit[i]
		if (q.ActorID != "" && a.ActorID != q.ActorID) || (q.Action != "" && !strings.Contains(a.Action, q.Action)) ||
			(q.TargetType != "" && a.TargetType != q.TargetType) || (q.TargetID != "" && a.TargetID != q.TargetID) ||
			(!q.From.IsZero() && a.CreatedAt.Before(q.From)) || (!q.To.IsZero() && a.CreatedAt.After(q.To)) {
			continue
		}
		out = append(out, a)
	}
	return page(out, q.Page, q.PageSize), len(out)
}

// ---------- events ----------

// IndexEvent stores an event; indexing the same event_id twice is a no-op (idempotent).
func (m *Memory) IndexEvent(ev ingest.Event) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	if _, dup := m.events[ev.EventID]; dup {
		return false
	}
	m.events[ev.EventID] = &ev
	m.eventList = append(m.eventList, &ev)
	// Evict the oldest events in chunks (10% over the cap) so the copy is amortized.
	if len(m.eventList) > m.maxEvents+m.maxEvents/10 {
		drop := len(m.eventList) - m.maxEvents
		for _, e := range m.eventList[:drop] {
			delete(m.events, e.EventID)
		}
		m.eventList = append([]*ingest.Event(nil), m.eventList[drop:]...)
	}
	return true
}

func (m *Memory) EventByID(id string) (ingest.Event, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if e, ok := m.events[id]; ok {
		return *e, nil
	}
	return ingest.Event{}, ErrNotFound
}

func (m *Memory) EventsByIDs(ids []string) []ingest.Event {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := make([]ingest.Event, 0, len(ids))
	for _, id := range ids {
		if e, ok := m.events[id]; ok {
			out = append(out, *e)
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].OccurredAt.Before(out[j].OccurredAt) })
	return out
}

func matchEvent(e *ingest.Event, q *EventQuery, needle string) bool {
	switch {
	case !q.From.IsZero() && e.OccurredAt.Before(q.From),
		!q.To.IsZero() && e.OccurredAt.After(q.To),
		q.EventType != "" && e.EventType != q.EventType,
		q.Severity != "" && string(e.Severity) != q.Severity,
		q.SrcIP != "" && e.SrcIP != q.SrcIP,
		q.DstIP != "" && e.DstIP != q.DstIP,
		q.Username != "" && !strings.EqualFold(e.Username, q.Username),
		q.Action != "" && e.Action != q.Action:
		return false
	}
	if needle != "" {
		hay := strings.ToLower(e.Message + " " + e.EventType + " " + e.Username + " " + e.SrcIP + " " + e.DstIP + " " + e.RawPayload)
		return strings.Contains(hay, needle)
	}
	return true
}

func (m *Memory) SearchEvents(q EventQuery) ([]ingest.Event, int) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	needle := strings.ToLower(strings.TrimSpace(q.Q))
	var hit []*ingest.Event
	for _, e := range m.eventList {
		if matchEvent(e, &q, needle) {
			hit = append(hit, e)
		}
	}
	sort.SliceStable(hit, func(i, j int) bool {
		a, b := hit[i], hit[j]
		if !a.OccurredAt.Equal(b.OccurredAt) {
			if q.Asc {
				return a.OccurredAt.Before(b.OccurredAt)
			}
			return a.OccurredAt.After(b.OccurredAt)
		}
		return a.EventID < b.EventID
	})
	pg := page(hit, q.Page, q.PageSize)
	out := make([]ingest.Event, len(pg))
	for i, e := range pg {
		out[i] = *e
	}
	return out, len(hit)
}

// EventStats returns total, a time histogram and top terms for a time range.
func (m *Memory) EventStats(from, to time.Time, interval time.Duration, limit int) (total int, buckets []Bucket, srcIPs, types []TermCount) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	q := EventQuery{From: from, To: to}
	hist := map[int64]int{}
	ips, ts := map[string]int{}, map[string]int{}
	for _, e := range m.eventList {
		if !matchEvent(e, &q, "") {
			continue
		}
		total++
		if interval > 0 {
			hist[e.OccurredAt.Truncate(interval).Unix()]++
		}
		if e.SrcIP != "" {
			ips[e.SrcIP]++
		}
		ts[e.EventType]++
	}
	if interval > 0 && !from.IsZero() && !to.IsZero() {
		for t := from.Truncate(interval); !t.After(to); t = t.Add(interval) {
			buckets = append(buckets, Bucket{TS: t, Count: hist[t.Unix()]})
		}
	}
	return total, buckets, top(ips, limit), top(ts, limit)
}

func top(m map[string]int, limit int) []TermCount {
	out := make([]TermCount, 0, len(m))
	for k, v := range m {
		out = append(out, TermCount{k, v})
	}
	sort.Slice(out, func(i, j int) bool {
		return out[i].Count > out[j].Count || (out[i].Count == out[j].Count && out[i].Term < out[j].Term)
	})
	if limit > 0 && len(out) > limit {
		out = out[:limit]
	}
	return out
}

// ---------- AI conversations ----------

func (m *Memory) SaveConversation(c Conversation) Conversation {
	m.mu.Lock()
	defer m.mu.Unlock()
	if c.ID == "" {
		c.ID, c.CreatedAt = NewID(), m.now()
	}
	c.UpdatedAt = m.now()
	m.convs[c.ID] = &c
	return c
}

func (m *Memory) ConversationByID(id string) (Conversation, error) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	if c, ok := m.convs[id]; ok {
		return *c, nil
	}
	return Conversation{}, ErrNotFound
}

func (m *Memory) AddAIMessage(msg AIMessage) {
	m.mu.Lock()
	defer m.mu.Unlock()
	msg.ID, msg.CreatedAt = NewID(), m.now()
	m.msgs = append(m.msgs, msg)
}

func (m *Memory) AIMessages(convID string) []AIMessage {
	m.mu.RLock()
	defer m.mu.RUnlock()
	var out []AIMessage
	for _, x := range m.msgs {
		if x.ConversationID == convID {
			out = append(out, x)
		}
	}
	return out
}

// DeleteConversation removes a conversation and its messages (retention control, FR-AI-008).
func (m *Memory) DeleteConversation(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	delete(m.convs, id)
	kept := m.msgs[:0:0]
	for _, x := range m.msgs {
		if x.ConversationID != id {
			kept = append(kept, x)
		}
	}
	m.msgs = kept
}
