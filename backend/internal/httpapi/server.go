// Package httpapi implements the /api/v1 REST API: authentication, RBAC,
// CSRF, validation, audit logging and all resource handlers.
package httpapi

import (
	"crypto/subtle"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"net/netip"
	"strconv"
	"strings"
	"sync/atomic"
	"time"

	"github.com/cybershield/cybershield/backend/internal/ai"
	"github.com/cybershield/cybershield/backend/internal/auth"
	"github.com/cybershield/cybershield/backend/internal/bus"
	"github.com/cybershield/cybershield/backend/internal/domain"
	"github.com/cybershield/cybershield/backend/internal/pipeline"
	"github.com/cybershield/cybershield/backend/internal/platform/httpx"
	"github.com/cybershield/cybershield/backend/internal/store"
)

const cookieName = "cs_session"

// Config holds API settings.
type Config struct {
	CookieSecure  bool
	SessionTTL    time.Duration
	AITimeout     time.Duration
	IngestPerSec  int // per data source
	MaxBatch      int
	AIProviderKey bool // whether an API key is configured (never the key itself)
	AIModel       string
}

// Server holds handler dependencies.
type Server struct {
	St       *store.Memory
	Pipe     *pipeline.Pipeline
	Bus      bus.Bus
	Provider ai.Provider
	KB       *ai.Knowledge
	Cfg      Config
	Log      *slog.Logger
	Started  time.Time

	aiEnabled, viewerAI atomic.Bool
	loginLim, aiLim     *auth.Limiter
	ingestLim           *auth.Limiter
	dummyHash           string
}

// New creates a Server.
func New(st *store.Memory, p *pipeline.Pipeline, b bus.Bus, prov ai.Provider, cfg Config, log *slog.Logger, aiEnabled, viewerAI bool) *Server {
	if cfg.SessionTTL == 0 {
		cfg.SessionTTL = 12 * time.Hour
	}
	if cfg.AITimeout == 0 {
		cfg.AITimeout = 30 * time.Second
	}
	if cfg.IngestPerSec == 0 {
		cfg.IngestPerSec = 5000
	}
	if cfg.MaxBatch == 0 {
		cfg.MaxBatch = 1000
	}
	s := &Server{St: st, Pipe: p, Bus: b, Provider: prov, KB: ai.LoadKnowledge(), Cfg: cfg, Log: log, Started: time.Now(),
		loginLim: auth.NewLimiter(5, 15*time.Minute), aiLim: auth.NewLimiter(20, time.Minute),
		ingestLim: auth.NewLimiter(cfg.IngestPerSec, time.Second)}
	s.aiEnabled.Store(aiEnabled)
	s.viewerAI.Store(viewerAI)
	s.dummyHash, _ = auth.HashPassword(auth.RandomToken(8))
	return s
}

func (s *Server) opts() auth.Options { return auth.Options{ViewerAI: s.viewerAI.Load()} }

type hctx struct {
	w    http.ResponseWriter
	r    *http.Request
	user *store.User
	sess *store.Session
}

type hfn func(c *hctx) (int, any, error)

var mutating = map[string]bool{"POST": true, "PUT": true, "PATCH": true, "DELETE": true}

// Common errors.
func errUnauth() error {
	return httpx.NewError(http.StatusUnauthorized, httpx.CodeUnauth, "Authentication required.")
}
func errForbidden() error {
	return httpx.NewError(http.StatusForbidden, httpx.CodeForbidden, "You do not have permission to perform this action.")
}
func errNotFound(what string) error {
	return httpx.NewError(http.StatusNotFound, httpx.CodeNotFound, what+" not found.")
}
func errConflict(msg string) error {
	return httpx.NewError(http.StatusConflict, httpx.CodeConflict, msg)
}
func bad(field, issue string) error {
	return httpx.NewError(http.StatusBadRequest, httpx.CodeValidation, "The request is invalid.", httpx.FieldIssue{Field: field, Issue: issue})
}
func badMany(issues []httpx.FieldIssue) error {
	return httpx.NewError(http.StatusBadRequest, httpx.CodeValidation, "The request is invalid.", issues...)
}
func mapStoreErr(err error, what string) error {
	switch {
	case errors.Is(err, store.ErrNotFound):
		return errNotFound(what)
	case errors.Is(err, store.ErrConflict):
		return errConflict(what + " already exists.")
	}
	return err
}

// route registers a handler. perm == "" means public; otherwise a valid
// session, CSRF token (for mutating methods) and the permission are required.
// Authorization is always enforced here, server-side (PRD §3.2).
func (s *Server) route(mux *http.ServeMux, pattern string, perm auth.Permission, fn hfn) {
	mux.HandleFunc(pattern, func(w http.ResponseWriter, r *http.Request) {
		c := &hctx{w: w, r: r}
		if perm != "" {
			if err := s.authenticate(c); err != nil {
				httpx.WriteError(w, r, err)
				return
			}
			if perm != permAny && !auth.Can(c.user.Role, perm, s.opts()) {
				httpx.WriteError(w, r, errForbidden())
				return
			}
		}
		status, body, err := fn(c)
		if err != nil {
			var apiErr *httpx.APIError
			if !errors.As(err, &apiErr) {
				s.Log.Error("handler error", "route", pattern, "error", err.Error(), "request_id", httpx.RequestID(r.Context()))
			}
			httpx.WriteError(w, r, err)
			return
		}
		if body == nil {
			w.WriteHeader(status)
			return
		}
		httpx.WriteJSON(w, status, body)
	})
}

// permAny requires authentication but no specific permission.
const permAny auth.Permission = "*"

func (s *Server) authenticate(c *hctx) error {
	ck, err := c.r.Cookie(cookieName)
	if err != nil || ck.Value == "" {
		return errUnauth()
	}
	sess, err := s.St.SessionByID(auth.HashToken(ck.Value))
	if err != nil {
		return errUnauth()
	}
	u, err := s.St.UserByID(sess.UserID)
	if err != nil || !u.IsActive {
		return errUnauth()
	}
	if mutating[c.r.Method] && subtle.ConstantTimeCompare([]byte(c.r.Header.Get("X-CSRF-Token")), []byte(sess.CSRF)) != 1 {
		return httpx.NewError(http.StatusForbidden, "CSRF_INVALID", "Missing or invalid CSRF token.")
	}
	c.user, c.sess = &u, &sess
	return nil
}

func (c *hctx) decode(dst any) error { return httpx.DecodeJSON(c.r, dst, false) }
func (c *hctx) q(name string) string { return strings.TrimSpace(c.r.URL.Query().Get(name)) }

func (c *hctx) paging() (page, size int, err error) {
	page, size = 1, 50
	if v := c.q("page"); v != "" {
		if page, err = strconv.Atoi(v); err != nil || page < 1 || page > 100000 {
			return 0, 0, bad("page", "must be a positive integer")
		}
	}
	if v := c.q("page_size"); v != "" {
		if size, err = strconv.Atoi(v); err != nil || size < 1 || size > 200 {
			return 0, 0, bad("page_size", "must be between 1 and 200")
		}
	}
	return page, size, nil
}

func (c *hctx) timeRange(defaultWindow time.Duration) (from, to time.Time, err error) {
	parse := func(name string) (time.Time, error) {
		v := c.q(name)
		if v == "" {
			return time.Time{}, nil
		}
		t, e := time.Parse(time.RFC3339, v)
		if e != nil {
			return time.Time{}, bad(name, "must be an RFC 3339 timestamp")
		}
		return t.UTC(), nil
	}
	if from, err = parse("from"); err != nil {
		return
	}
	if to, err = parse("to"); err != nil {
		return
	}
	if defaultWindow > 0 {
		if to.IsZero() {
			to = time.Now().UTC()
		}
		if from.IsZero() {
			from = to.Add(-defaultWindow)
		}
	}
	if !from.IsZero() && !to.IsZero() && from.After(to) {
		err = bad("from", "must be before to")
	}
	return
}

func (c *hctx) severity(name string) (string, error) {
	v := c.q(name)
	if v == "" {
		return "", nil
	}
	if !domain.Severity(v).Valid() {
		return "", bad(name, "must be one of critical, high, medium, low, info")
	}
	return v, nil
}

func (c *hctx) ip(name string) (string, error) {
	v := c.q(name)
	if v == "" {
		return "", nil
	}
	a, err := netip.ParseAddr(v)
	if err != nil {
		return "", bad(name, "must be a valid IP address")
	}
	return a.Unmap().String(), nil
}

func clientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

type pageInfo struct {
	Page     int `json:"page"`
	PageSize int `json:"page_size"`
	Total    int `json:"total"`
}

type listResp struct {
	Items any       `json:"items"`
	Page  *pageInfo `json:"page,omitempty"`
}

type userRef struct {
	ID          string `json:"id"`
	DisplayName string `json:"display_name"`
}

func (s *Server) ref(id string) *userRef {
	if id == "" {
		return nil
	}
	if u, err := s.St.UserByID(id); err == nil {
		return &userRef{u.ID, u.DisplayName}
	}
	return &userRef{id, "(deleted user)"}
}

func (s *Server) audit(c *hctx, action, targetType, targetID string, before, after map[string]any) {
	actor := ""
	if c.user != nil {
		actor = c.user.ID
	}
	s.St.AddAudit(store.AuditLog{ActorID: actor, Action: action, TargetType: targetType, TargetID: targetID, Before: before, After: after})
}

// Register mounts every /api/v1 route on mux.
func (s *Server) Register(mux *http.ServeMux) {
	// auth & users
	s.route(mux, "POST /api/v1/auth/login", "", s.login)
	s.route(mux, "POST /api/v1/auth/logout", permAny, s.logout)
	s.route(mux, "GET /api/v1/auth/me", permAny, s.me)
	s.route(mux, "GET /api/v1/users", auth.PermManageUsers, s.listUsers)
	s.route(mux, "POST /api/v1/users", auth.PermManageUsers, s.createUser)
	s.route(mux, "PATCH /api/v1/users/{userId}", auth.PermManageUsers, s.patchUser)
	s.route(mux, "GET /api/v1/users/assignable", auth.PermViewSecurityData, s.assignable)
	// ingestion (source-token auth, handled inside)
	mux.HandleFunc("POST /api/v1/ingest/events", s.ingestOne)
	mux.HandleFunc("POST /api/v1/ingest/events/batch", s.ingestBatch)
	// data sources
	s.route(mux, "GET /api/v1/data-sources", auth.PermManageSources, s.listSources)
	s.route(mux, "POST /api/v1/data-sources", auth.PermManageSources, s.createSource)
	s.route(mux, "GET /api/v1/data-sources/{sourceId}", auth.PermManageSources, s.getSource)
	s.route(mux, "PATCH /api/v1/data-sources/{sourceId}", auth.PermManageSources, s.patchSource)
	s.route(mux, "POST /api/v1/data-sources/{sourceId}/rotate-token", auth.PermManageSources, s.rotateToken)
	s.route(mux, "POST /api/v1/data-sources/{sourceId}/revoke-token", auth.PermManageSources, s.revokeToken)
	// events & dashboard
	s.route(mux, "GET /api/v1/events", auth.PermViewSecurityData, s.listEvents)
	s.route(mux, "GET /api/v1/events/{eventId}", auth.PermViewSecurityData, s.getEvent)
	s.route(mux, "GET /api/v1/events/{eventId}/related", auth.PermViewSecurityData, s.relatedEvent)
	s.route(mux, "GET /api/v1/dashboard/summary", auth.PermViewSecurityData, s.dashSummary)
	s.route(mux, "GET /api/v1/dashboard/event-trends", auth.PermViewSecurityData, s.dashTrends)
	s.route(mux, "GET /api/v1/dashboard/top-sources", auth.PermViewSecurityData, s.dashTop)
	s.route(mux, "GET /api/v1/dashboard/recent-alerts", auth.PermViewSecurityData, s.dashRecent)
	// rules
	s.route(mux, "GET /api/v1/rules", auth.PermViewRules, s.listRules)
	s.route(mux, "POST /api/v1/rules", auth.PermManageRules, s.createRule)
	s.route(mux, "GET /api/v1/rules/{ruleId}", auth.PermViewRules, s.getRule)
	s.route(mux, "PATCH /api/v1/rules/{ruleId}", auth.PermManageRules, s.patchRule)
	s.route(mux, "POST /api/v1/rules/{ruleId}/test", auth.PermManageRules, s.testRule)
	s.route(mux, "POST /api/v1/rules/{ruleId}/enable", auth.PermManageRules, s.toggleRule(true))
	s.route(mux, "POST /api/v1/rules/{ruleId}/disable", auth.PermManageRules, s.toggleRule(false))
	// alerts
	s.route(mux, "GET /api/v1/alerts", auth.PermViewSecurityData, s.listAlerts)
	s.route(mux, "GET /api/v1/alerts/{alertId}", auth.PermViewSecurityData, s.getAlert)
	s.route(mux, "PATCH /api/v1/alerts/{alertId}", auth.PermEditAlerts, s.patchAlert)
	s.route(mux, "POST /api/v1/alerts/{alertId}/notes", auth.PermEditAlerts, s.noteHandler("alert"))
	s.route(mux, "POST /api/v1/alerts/{alertId}/assign", auth.PermEditAlerts, s.assignAlert)
	s.route(mux, "POST /api/v1/alerts/{alertId}/link-incident", auth.PermEditIncidents, s.linkFromAlert)
	// incidents
	s.route(mux, "GET /api/v1/incidents", auth.PermViewSecurityData, s.listIncidents)
	s.route(mux, "POST /api/v1/incidents", auth.PermEditIncidents, s.createIncident)
	s.route(mux, "GET /api/v1/incidents/{incidentId}", auth.PermViewSecurityData, s.getIncident)
	s.route(mux, "PATCH /api/v1/incidents/{incidentId}", auth.PermEditIncidents, s.patchIncident)
	s.route(mux, "POST /api/v1/incidents/{incidentId}/alerts", auth.PermEditIncidents, s.linkAlerts)
	s.route(mux, "DELETE /api/v1/incidents/{incidentId}/alerts/{alertId}", auth.PermEditIncidents, s.unlinkAlert)
	s.route(mux, "POST /api/v1/incidents/{incidentId}/notes", auth.PermEditIncidents, s.noteHandler("incident"))
	// AI
	s.route(mux, "POST /api/v1/ai/alerts/{alertId}/summary", auth.PermUseAI, s.aiAlert)
	s.route(mux, "POST /api/v1/ai/incidents/{incidentId}/summary", auth.PermUseAI, s.aiIncident("summarize_incident"))
	s.route(mux, "POST /api/v1/ai/incidents/{incidentId}/report", auth.PermUseAI, s.aiIncident("incident_report"))
	s.route(mux, "POST /api/v1/ai/chat", auth.PermUseAI, s.aiChat)
	s.route(mux, "DELETE /api/v1/ai/conversations/{conversationId}", auth.PermUseAI, s.aiDeleteConversation)
	// admin
	s.route(mux, "GET /api/v1/audit-logs", auth.PermViewAudit, s.listAudit)
	s.route(mux, "GET /api/v1/system/health", auth.PermViewSystemHealth, s.systemHealth)
	s.route(mux, "GET /api/v1/settings", auth.PermManageSettings, s.getSettings)
	s.route(mux, "PATCH /api/v1/settings", auth.PermManageSettings, s.patchSettings)
	mux.HandleFunc("/api/v1/", func(w http.ResponseWriter, r *http.Request) {
		httpx.WriteError(w, r, errNotFound("Route"))
	})
}

// ---------- auth ----------

type meResp struct {
	ID          string    `json:"id"`
	Email       string    `json:"email"`
	DisplayName string    `json:"display_name"`
	Role        auth.Role `json:"role"`
	CSRF        string    `json:"csrf_token"`
	Permissions []string  `json:"permissions"`
}

var allPerms = []auth.Permission{auth.PermViewSecurityData, auth.PermViewRules, auth.PermEditAlerts, auth.PermEditIncidents, auth.PermUseAI,
	auth.PermManageRules, auth.PermManageSources, auth.PermManageUsers, auth.PermViewAudit, auth.PermViewSystemHealth, auth.PermManageSettings}

func (s *Server) meFor(u *store.User, csrf string) meResp {
	perms := []string{}
	for _, p := range allPerms {
		if p == auth.PermUseAI && !s.aiEnabled.Load() {
			continue
		}
		if auth.Can(u.Role, p, s.opts()) {
			perms = append(perms, string(p))
		}
	}
	return meResp{u.ID, u.Email, u.DisplayName, u.Role, csrf, perms}
}

func (s *Server) login(c *hctx) (int, any, error) {
	var in struct{ Email, Password string }
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))
	if in.Email == "" || len(in.Email) > 254 || in.Password == "" || len(in.Password) > 256 {
		return 0, nil, bad("email", "email and password are required")
	}
	key := clientIP(c.r) + "|" + in.Email
	limited := func(wait time.Duration) error {
		c.w.Header().Set("Retry-After", strconv.Itoa(int(wait.Seconds())+1))
		return httpx.NewError(http.StatusTooManyRequests, httpx.CodeRateLimited, "Too many sign-in attempts. Try again later.")
	}
	if blocked, wait := s.loginLim.Blocked(key); blocked {
		return 0, nil, limited(wait)
	}
	u, err := s.St.UserByEmail(in.Email)
	hash := s.dummyHash // verify against a dummy hash so unknown emails take the same time
	if err == nil {
		hash = u.PasswordHash
	}
	if !auth.VerifyPassword(hash, in.Password) || err != nil || !u.IsActive {
		s.loginLim.Allow(key)
		s.St.AddAudit(store.AuditLog{Action: "auth.login_failed", TargetType: "user", TargetID: in.Email, After: map[string]any{"ip": clientIP(c.r)}})
		s.Log.Warn("login failed", "email", in.Email)
		return 0, nil, httpx.NewError(http.StatusUnauthorized, httpx.CodeUnauth, "Invalid email or password.")
	}
	s.loginLim.Reset(key)
	token, csrf := auth.RandomToken(32), auth.RandomToken(16)
	s.St.PutSession(store.Session{ID: auth.HashToken(token), UserID: u.ID, CSRF: csrf, ExpiresAt: time.Now().UTC().Add(s.Cfg.SessionTTL)})
	http.SetCookie(c.w, &http.Cookie{Name: cookieName, Value: token, Path: "/", HttpOnly: true, Secure: s.Cfg.CookieSecure,
		SameSite: http.SameSiteLaxMode, MaxAge: int(s.Cfg.SessionTTL.Seconds())})
	s.St.AddAudit(store.AuditLog{ActorID: u.ID, Action: "auth.login", TargetType: "user", TargetID: u.ID})
	return 200, s.meFor(&u, csrf), nil
}

func (s *Server) logout(c *hctx) (int, any, error) {
	s.St.DeleteSession(c.sess.ID)
	http.SetCookie(c.w, &http.Cookie{Name: cookieName, Value: "", Path: "/", HttpOnly: true, Secure: s.Cfg.CookieSecure, SameSite: http.SameSiteLaxMode, MaxAge: -1})
	s.audit(c, "auth.logout", "user", c.user.ID, nil, nil)
	return 204, nil, nil
}

func (s *Server) me(c *hctx) (int, any, error) { return 200, s.meFor(c.user, c.sess.CSRF), nil }

// ---------- users ----------

func (s *Server) listUsers(c *hctx) (int, any, error) {
	return 200, listResp{Items: s.St.ListUsers()}, nil
}

func (s *Server) assignable(c *hctx) (int, any, error) {
	out := []userRef{}
	for _, u := range s.St.ListUsers() {
		if u.IsActive && auth.Can(u.Role, auth.PermEditAlerts, auth.Options{}) {
			out = append(out, userRef{u.ID, u.DisplayName})
		}
	}
	return 200, listResp{Items: out}, nil
}

func (s *Server) createUser(c *hctx) (int, any, error) {
	var in struct {
		Email, Password string
		DisplayName     string    `json:"display_name"`
		Role            auth.Role `json:"role"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	var issues []httpx.FieldIssue
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))
	if !strings.Contains(in.Email, "@") || len(in.Email) > 254 {
		issues = append(issues, httpx.FieldIssue{Field: "email", Issue: "must be a valid email address"})
	}
	if n := len(strings.TrimSpace(in.DisplayName)); n == 0 || n > 100 {
		issues = append(issues, httpx.FieldIssue{Field: "display_name", Issue: "is required (max 100 characters)"})
	}
	if !in.Role.Valid() {
		issues = append(issues, httpx.FieldIssue{Field: "role", Issue: "must be admin, analyst or viewer"})
	}
	if err := auth.ValidatePassword(in.Password); err != nil {
		issues = append(issues, httpx.FieldIssue{Field: "password", Issue: err.Error()})
	}
	if len(issues) > 0 {
		return 0, nil, badMany(issues)
	}
	hash, err := auth.HashPassword(in.Password)
	if err != nil {
		return 0, nil, err
	}
	u, err := s.St.CreateUser(store.User{Email: in.Email, DisplayName: strings.TrimSpace(in.DisplayName), Role: in.Role, PasswordHash: hash, IsActive: true})
	if err != nil {
		return 0, nil, mapStoreErr(err, "A user with this email")
	}
	s.audit(c, "user.created", "user", u.ID, nil, map[string]any{"email": u.Email, "role": u.Role})
	return 201, u, nil
}

func (s *Server) patchUser(c *hctx) (int, any, error) {
	u, err := s.St.UserByID(c.r.PathValue("userId"))
	if err != nil {
		return 0, nil, errNotFound("User")
	}
	var in struct {
		DisplayName *string    `json:"display_name"`
		Role        *auth.Role `json:"role"`
		IsActive    *bool      `json:"is_active"`
	}
	if err := c.decode(&in); err != nil {
		return 0, nil, err
	}
	before := map[string]any{"role": u.Role, "is_active": u.IsActive, "display_name": u.DisplayName}
	if in.Role != nil {
		if !in.Role.Valid() {
			return 0, nil, bad("role", "must be admin, analyst or viewer")
		}
		u.Role = *in.Role
	}
	if in.IsActive != nil {
		u.IsActive = *in.IsActive
	}
	if in.DisplayName != nil {
		if n := len(strings.TrimSpace(*in.DisplayName)); n == 0 || n > 100 {
			return 0, nil, bad("display_name", "is required (max 100 characters)")
		}
		u.DisplayName = strings.TrimSpace(*in.DisplayName)
	}
	if u.ID == c.user.ID && (!u.IsActive || u.Role != auth.RoleAdmin) {
		return 0, nil, errConflict("You cannot deactivate or demote your own account.")
	}
	if err := s.St.UpdateUser(u); err != nil {
		return 0, nil, err
	}
	s.audit(c, "user.updated", "user", u.ID, before, map[string]any{"role": u.Role, "is_active": u.IsActive, "display_name": u.DisplayName})
	return 200, u, nil
}

// SeedDemoUsers creates the three local demo accounts when the store is empty.
func SeedDemoUsers(st *store.Memory) (adminID string, err error) {
	if us := st.ListUsers(); len(us) > 0 {
		for _, u := range us {
			if u.Role == auth.RoleAdmin {
				return u.ID, nil
			}
		}
		return "", nil
	}
	for _, d := range DemoAccounts {
		h, err := auth.HashPassword(d.Password)
		if err != nil {
			return "", err
		}
		u, err := st.CreateUser(store.User{Email: d.Email, DisplayName: d.Name, Role: d.Role, PasswordHash: h, IsActive: true})
		if err != nil {
			return "", err
		}
		if d.Role == auth.RoleAdmin {
			adminID = u.ID
		}
	}
	return adminID, nil
}

// DemoAccounts are LOCAL-ONLY credentials, seeded only when SEED_DEMO=true.
var DemoAccounts = []struct {
	Email, Name, Password string
	Role                  auth.Role
}{
	{"admin@cybershield.local", "Demo Admin", "admin-demo-local-1", auth.RoleAdmin},
	{"analyst@cybershield.local", "Demo Analyst", "analyst-demo-local-1", auth.RoleAnalyst},
	{"viewer@cybershield.local", "Demo Viewer", "viewer-demo-local-1", auth.RoleViewer},
}
