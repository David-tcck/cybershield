// Package store holds persistence models and the in-memory store used by the
// all-in-one demo binary and by tests. See ADR-0005.
package store

import (
	"crypto/rand"
	"errors"
	"fmt"
	"time"

	"github.com/cybershield/cybershield/backend/internal/auth"
	"github.com/cybershield/cybershield/backend/internal/domain"
)

// Errors returned by stores.
var (
	ErrNotFound = errors.New("not found")
	ErrConflict = errors.New("conflict")
)

// NewID returns a random UUIDv4.
func NewID() string {
	var b [16]byte
	if _, err := rand.Read(b[:]); err != nil {
		panic(err)
	}
	b[6] = (b[6] & 0x0f) | 0x40
	b[8] = (b[8] & 0x3f) | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", b[0:4], b[4:6], b[6:8], b[8:10], b[10:16])
}

type User struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	DisplayName  string    `json:"display_name"`
	PasswordHash string    `json:"-"`
	Role         auth.Role `json:"role"`
	IsActive     bool      `json:"is_active"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Session struct {
	ID        string // SHA-256 of the cookie token
	UserID    string
	CSRF      string
	ExpiresAt time.Time
}

type DataSource struct {
	ID             string     `json:"id"`
	Name           string     `json:"name"`
	Type           string     `json:"type"`
	Description    string     `json:"description"`
	TokenHash      string     `json:"-"`
	TokenPrefix    string     `json:"token_prefix"`
	Status         string     `json:"status"` // active | revoked
	LastEventAt    *time.Time `json:"last_event_at"`
	EventsReceived int64      `json:"events_received"`
	ErrorCount     int64      `json:"error_count"`
	CreatedBy      string     `json:"-"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type Alert struct {
	ID               string
	Fingerprint      string
	RuleID           string
	RuleName         string
	RuleVersion      int
	Title            string
	Description      string
	Severity         domain.Severity
	Status           domain.AlertStatus
	FirstSeen        time.Time
	LastSeen         time.Time
	OccurrenceCount  int
	AssigneeID       string
	SourceEntities   map[string]any
	MatchedValues    map[string]any
	EvidenceEventIDs []string
	CreatedAt        time.Time
	UpdatedAt        time.Time
}

// Open reports whether the alert is still being worked.
func (a *Alert) Open() bool {
	return a.Status == domain.AlertNew || a.Status == domain.AlertInProgress
}

type Incident struct {
	ID          string
	Title       string
	Description string
	Severity    domain.Severity
	Status      domain.IncidentStatus
	OwnerID     string
	CreatedBy   string
	CreatedAt   time.Time
	UpdatedAt   time.Time
	ResolvedAt  *time.Time
}

type IncidentLink struct {
	IncidentID string
	AlertID    string
	LinkedBy   string
	LinkedAt   time.Time
}

type Note struct {
	ID         string
	ParentType string // alert | incident
	ParentID   string
	AuthorID   string
	Body       string
	CreatedAt  time.Time
}

type AuditLog struct {
	ID         int64
	ActorID    string
	Action     string
	TargetType string
	TargetID   string
	Before     map[string]any
	After      map[string]any
	CreatedAt  time.Time
}

type Conversation struct {
	ID          string
	UserID      string
	ContextType string
	ContextID   string
	Title       string
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

type AIMessage struct {
	ID             string
	ConversationID string
	Role           string // user | assistant
	Content        string
	EvidenceRefs   any
	ModelMetadata  any
	CreatedAt      time.Time
}

// Filters.
type EventQuery struct {
	From, To                                               time.Time
	EventType, Severity, SrcIP, DstIP, Username, Action, Q string
	Page, PageSize                                         int
	Asc                                                    bool
}

type AlertQuery struct {
	Status, Severity, RuleID, AssigneeID, SrcIP, Q string
	From, To                                       time.Time
	Page, PageSize                                 int
	Sort                                           string // last_seen | -last_seen | severity | -severity
}

type IncidentQuery struct {
	Status, Severity, OwnerID string
	Page, PageSize            int
}

type AuditQuery struct {
	ActorID, Action, TargetType, TargetID string
	From, To                              time.Time
	Page, PageSize                        int
}

type TermCount struct {
	Term  string `json:"term"`
	Count int    `json:"count"`
}

type Bucket struct {
	TS    time.Time `json:"ts"`
	Count int       `json:"count"`
}
