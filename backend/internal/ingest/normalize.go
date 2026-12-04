// Package ingest validates and normalizes incoming security events (FR-ING, FR-NORM).
package ingest

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/netip"
	"strings"
	"time"

	"github.com/cybershield/cybershield/backend/internal/domain"
)

// SchemaVersion of the normalized event envelope.
const SchemaVersion = 1

// Limits on individual fields.
const (
	maxEventIDLen  = 128
	maxEventType   = 128
	maxUsername    = 256
	maxShortField  = 64
	maxMessage     = 8192
	maxFutureSkew  = 5 * time.Minute
	maxPastAge     = 30 * 24 * time.Hour
	maxAttrEntries = 100
)

// Event is the normalized common schema (PRD §5.4).
type Event struct {
	SchemaVersion int             `json:"schema_version"`
	EventID       string          `json:"event_id"`
	SourceID      string          `json:"source_id"`
	SourceType    string          `json:"source_type,omitempty"`
	EventType     string          `json:"event_type"`
	OccurredAt    time.Time       `json:"occurred_at"`
	ReceivedAt    time.Time       `json:"received_at"`
	Severity      domain.Severity `json:"severity"`
	SrcIP         string          `json:"src_ip,omitempty"`
	SrcPort       *int            `json:"src_port,omitempty"`
	DstIP         string          `json:"dst_ip,omitempty"`
	DstPort       *int            `json:"dst_port,omitempty"`
	Username      string          `json:"username,omitempty"`
	Action        string          `json:"action,omitempty"`
	Protocol      string          `json:"protocol,omitempty"`
	Message       string          `json:"message,omitempty"`
	Attributes    map[string]any  `json:"attributes,omitempty"`
	RawPayload    string          `json:"raw_payload"`
	Fingerprint   string          `json:"fingerprint"`
}

// Source identifies the authenticated data source. SourceID always comes from
// the token, never from the payload (prevents source impersonation).
type Source struct {
	ID   string
	Type string
}

// FieldError is one validation failure.
type FieldError struct {
	Field string `json:"field"`
	Issue string `json:"issue"`
}

// ValidationError aggregates field errors.
type ValidationError struct{ Fields []FieldError }

func (e *ValidationError) Error() string {
	parts := make([]string, len(e.Fields))
	for i, f := range e.Fields {
		parts[i] = f.Field + ": " + f.Issue
	}
	return "invalid event: " + strings.Join(parts, "; ")
}

var knownFields = map[string]bool{
	"event_id": true, "event_type": true, "occurred_at": true, "severity": true,
	"src_ip": true, "src_port": true, "dst_ip": true, "dst_port": true,
	"username": true, "action": true, "protocol": true, "message": true, "attributes": true,
	"source_id": true, // accepted but ignored (taken from token)
}

// Normalize validates raw JSON and returns a normalized event.
// now is injected for deterministic tests.
func Normalize(raw []byte, src Source, now time.Time) (*Event, error) {
	var m map[string]any
	if err := json.Unmarshal(raw, &m); err != nil {
		return nil, &ValidationError{Fields: []FieldError{{Field: "body", Issue: "must be a JSON object"}}}
	}
	now = now.UTC()
	ev := &Event{
		SchemaVersion: SchemaVersion,
		SourceID:      src.ID,
		SourceType:    src.Type,
		ReceivedAt:    now,
		RawPayload:    string(raw),
	}
	var errs []FieldError
	add := func(f, issue string) { errs = append(errs, FieldError{Field: f, Issue: issue}) }

	ev.EventID = str(m, "event_id")
	if len(ev.EventID) > maxEventIDLen {
		add("event_id", fmt.Sprintf("must be at most %d characters", maxEventIDLen))
	}

	ev.EventType = strings.ToLower(str(m, "event_type"))
	switch {
	case ev.EventType == "":
		add("event_type", "is required")
	case len(ev.EventType) > maxEventType:
		add("event_type", "is too long")
	}

	if v, ok := m["occurred_at"].(float64); ok {
		ev.OccurredAt = time.Unix(int64(v), 0).UTC()
		if ev.OccurredAt.After(now.Add(maxFutureSkew)) || ev.OccurredAt.Before(now.Add(-maxPastAge)) {
			add("occurred_at", "is outside the accepted time range")
		}
	} else if ts := str(m, "occurred_at"); ts != "" {
		t, err := parseTime(ts)
		switch {
		case err != nil:
			add("occurred_at", "must be RFC 3339 (e.g. 2026-01-02T15:04:05Z) or unix seconds")
		case t.After(now.Add(maxFutureSkew)):
			add("occurred_at", "is too far in the future")
		case t.Before(now.Add(-maxPastAge)):
			add("occurred_at", "is older than 30 days")
		default:
			ev.OccurredAt = t.UTC()
		}
	} else {
		ev.OccurredAt = now
	}

	sev, err := domain.ParseSeverity(str(m, "severity"))
	if err != nil {
		add("severity", "must be one of critical, high, medium, low, info")
	}
	ev.Severity = sev

	ev.SrcIP = normIP(m, "src_ip", add)
	ev.DstIP = normIP(m, "dst_ip", add)
	ev.SrcPort = normPort(m, "src_port", add)
	ev.DstPort = normPort(m, "dst_port", add)

	ev.Username = str(m, "username")
	if len(ev.Username) > maxUsername {
		add("username", "is too long")
	}
	ev.Action = strings.ToLower(str(m, "action"))
	ev.Protocol = strings.ToLower(str(m, "protocol"))
	for f, v := range map[string]string{"action": ev.Action, "protocol": ev.Protocol} {
		if len(v) > maxShortField {
			add(f, "is too long")
		}
	}
	ev.Message = str(m, "message")
	if len(ev.Message) > maxMessage {
		add("message", "is too long")
	}

	// Preserve unknown fields (FR-NORM-003).
	attrs := map[string]any{}
	if a, ok := m["attributes"].(map[string]any); ok {
		for k, v := range a {
			attrs[k] = v
		}
	} else if _, present := m["attributes"]; present && m["attributes"] != nil {
		add("attributes", "must be an object")
	}
	for k, v := range m {
		if !knownFields[k] {
			attrs[k] = v
		}
	}
	if len(attrs) > maxAttrEntries {
		add("attributes", fmt.Sprintf("must have at most %d entries", maxAttrEntries))
	}
	if len(attrs) > 0 {
		ev.Attributes = attrs
	}

	if len(errs) > 0 {
		return nil, &ValidationError{Fields: errs}
	}

	ev.Fingerprint = Fingerprint(ev)
	if ev.EventID == "" {
		ev.EventID = NewEventID(now)
	}
	return ev, nil
}

// Fingerprint is a stable hash of the identifying content of an event, used
// for best-effort deduplication when a source sends no event_id (FR-ING-009).
func Fingerprint(ev *Event) string {
	h := sha256.New()
	write := func(s string) { h.Write([]byte(s)); h.Write([]byte{0}) }
	write(ev.SourceID)
	if ev.EventID != "" {
		write("id:" + ev.EventID)
	} else {
		write(ev.EventType)
		write(ev.OccurredAt.Format(time.RFC3339Nano))
		write(ev.SrcIP)
		write(ev.DstIP)
		write(portStr(ev.SrcPort))
		write(portStr(ev.DstPort))
		write(ev.Username)
		write(ev.Action)
		write(ev.Message)
	}
	return hex.EncodeToString(h.Sum(nil))
}

// PartitionKey implements ADR-0003: src_ip, falling back to source_id.
func (ev *Event) PartitionKey() string {
	if ev.SrcIP != "" {
		return ev.SrcIP
	}
	return ev.SourceID
}

// NewEventID returns a time-sortable random ID: 12 hex chars of ms timestamp + 16 random hex chars.
func NewEventID(now time.Time) string {
	var b [8]byte
	_, _ = rand.Read(b[:])
	return fmt.Sprintf("%012x%s", now.UnixMilli(), hex.EncodeToString(b[:]))
}

func str(m map[string]any, k string) string {
	switch v := m[k].(type) {
	case string:
		return strings.TrimSpace(v)
	case nil:
		return ""
	default:
		return strings.TrimSpace(fmt.Sprint(v))
	}
}

func parseTime(s string) (time.Time, error) {
	for _, layout := range []string{time.RFC3339Nano, time.RFC3339, "2006-01-02T15:04:05"} {
		if t, err := time.Parse(layout, s); err == nil {
			return t, nil
		}
	}
	return time.Time{}, fmt.Errorf("bad time")
}

func normIP(m map[string]any, k string, add func(string, string)) string {
	s := str(m, k)
	if s == "" {
		return ""
	}
	a, err := netip.ParseAddr(s)
	if err != nil {
		add(k, "must be a valid IPv4 or IPv6 address")
		return ""
	}
	return a.Unmap().String()
}

func normPort(m map[string]any, k string, add func(string, string)) *int {
	v, ok := m[k]
	if !ok || v == nil {
		return nil
	}
	f, ok := v.(float64)
	if !ok || f != float64(int(f)) || f < 0 || f > 65535 {
		add(k, "must be an integer between 0 and 65535")
		return nil
	}
	p := int(f)
	return &p
}

func portStr(p *int) string {
	if p == nil {
		return ""
	}
	return fmt.Sprint(*p)
}
