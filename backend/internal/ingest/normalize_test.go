package ingest

import (
	"errors"
	"strings"
	"testing"
	"time"

	"github.com/cybershield/cybershield/backend/internal/domain"
)

var (
	now = time.Date(2026, 12, 4, 10, 0, 0, 0, time.UTC)
	src = Source{ID: "11111111-1111-1111-1111-111111111111", Type: "syslog"}
)

func fieldIssues(t *testing.T, err error) map[string]string {
	t.Helper()
	var ve *ValidationError
	if !errors.As(err, &ve) {
		t.Fatalf("want ValidationError, got %v", err)
	}
	out := map[string]string{}
	for _, f := range ve.Fields {
		out[f.Field] = f.Issue
	}
	return out
}

func TestNormalize_ValidEventIsNormalized(t *testing.T) {
	raw := `{"event_type":"AUTH.LOGIN.FAILURE","occurred_at":"2026-12-04T17:00:00+07:00",
	  "severity":"High","src_ip":"::ffff:10.0.0.5","dst_port":22,"username":"alice",
	  "action":"DENY","source_id":"spoofed","vendor_field":"x"}`
	ev, err := Normalize([]byte(raw), src, now)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if ev.EventType != "auth.login.failure" {
		t.Errorf("event_type not lower-cased: %q", ev.EventType)
	}
	if want := time.Date(2026, 12, 4, 10, 0, 0, 0, time.UTC); !ev.OccurredAt.Equal(want) || ev.OccurredAt.Location() != time.UTC {
		t.Errorf("occurred_at not converted to UTC: %v", ev.OccurredAt)
	}
	if ev.Severity != domain.SevHigh {
		t.Errorf("severity = %q", ev.Severity)
	}
	if ev.SrcIP != "10.0.0.5" {
		t.Errorf("IPv4-mapped address not unmapped: %q", ev.SrcIP)
	}
	if ev.DstPort == nil || *ev.DstPort != 22 {
		t.Errorf("dst_port = %v", ev.DstPort)
	}
	if ev.SourceID != src.ID {
		t.Errorf("source_id must come from token, got %q", ev.SourceID)
	}
	if ev.Attributes["vendor_field"] != "x" {
		t.Errorf("unknown field not preserved in attributes: %v", ev.Attributes)
	}
	if _, leaked := ev.Attributes["source_id"]; leaked {
		t.Errorf("source_id from payload must not be preserved")
	}
	if ev.EventID == "" || ev.Fingerprint == "" {
		t.Errorf("event_id and fingerprint must be assigned")
	}
	if ev.RawPayload != raw {
		t.Errorf("raw payload not preserved")
	}
	if ev.ReceivedAt != now || ev.SchemaVersion != SchemaVersion {
		t.Errorf("metadata not set")
	}
}

func TestNormalize_DefaultsWhenOptionalFieldsMissing(t *testing.T) {
	ev, err := Normalize([]byte(`{"event_type":"net.connection"}`), src, now)
	if err != nil {
		t.Fatal(err)
	}
	if !ev.OccurredAt.Equal(now) {
		t.Errorf("occurred_at should default to received time")
	}
	if ev.Severity != domain.SevInfo {
		t.Errorf("severity should default to info, got %q", ev.Severity)
	}
	if ev.Attributes != nil {
		t.Errorf("attributes should be omitted when empty")
	}
}

func TestNormalize_UnixSecondsTimestamp(t *testing.T) {
	ev, err := Normalize([]byte(`{"event_type":"x","occurred_at":1796374800}`), src, now)
	if err != nil {
		t.Fatal(err)
	}
	if ev.OccurredAt.Unix() != 1796374800 {
		t.Errorf("got %v", ev.OccurredAt)
	}
}

func TestNormalize_RejectsInvalidFields(t *testing.T) {
	cases := []struct {
		name, body, field string
	}{
		{"missing type", `{}`, "event_type"},
		{"bad ip", `{"event_type":"x","src_ip":"999.1.1.1"}`, "src_ip"},
		{"bad port", `{"event_type":"x","dst_port":70000}`, "dst_port"},
		{"fractional port", `{"event_type":"x","src_port":22.5}`, "src_port"},
		{"port as string", `{"event_type":"x","src_port":"22"}`, "src_port"},
		{"bad time", `{"event_type":"x","occurred_at":"yesterday"}`, "occurred_at"},
		{"future time", `{"event_type":"x","occurred_at":"2027-01-01T00:00:00Z"}`, "occurred_at"},
		{"bad severity", `{"event_type":"x","severity":"urgent"}`, "severity"},
		{"attributes not object", `{"event_type":"x","attributes":[1]}`, "attributes"},
		{"long event id", `{"event_type":"x","event_id":"` + strings.Repeat("a", 129) + `"}`, "event_id"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			_, err := Normalize([]byte(tc.body), src, now)
			if _, ok := fieldIssues(t, err)[tc.field]; !ok {
				t.Errorf("expected issue on %s, got %v", tc.field, err)
			}
		})
	}
}

func TestNormalize_ReportsAllErrorsAtOnce(t *testing.T) {
	_, err := Normalize([]byte(`{"src_ip":"nope","dst_port":-1}`), src, now)
	issues := fieldIssues(t, err)
	for _, f := range []string{"event_type", "src_ip", "dst_port"} {
		if _, ok := issues[f]; !ok {
			t.Errorf("missing issue for %s", f)
		}
	}
}

func TestNormalize_NotJSONObject(t *testing.T) {
	for _, body := range []string{`[]`, `"x"`, `{bad`} {
		_, err := Normalize([]byte(body), src, now)
		if _, ok := fieldIssues(t, err)["body"]; !ok {
			t.Errorf("%s: expected body error", body)
		}
	}
}

func TestFingerprint_StableAndSourceScoped(t *testing.T) {
	body := []byte(`{"event_type":"auth.login.failure","occurred_at":"2026-12-04T09:59:00Z","src_ip":"10.0.0.1","username":"bob"}`)
	a, _ := Normalize(body, src, now)
	b, _ := Normalize(body, src, now.Add(time.Second)) // received later, same content
	if a.Fingerprint != b.Fingerprint {
		t.Errorf("fingerprint must not depend on received_at")
	}
	if a.EventID == b.EventID {
		t.Errorf("generated event IDs must be unique")
	}
	c, _ := Normalize(body, Source{ID: "other"}, now)
	if a.Fingerprint == c.Fingerprint {
		t.Errorf("fingerprint must be scoped to the source")
	}
	withID, _ := Normalize([]byte(`{"event_type":"x","event_id":"abc"}`), src, now)
	withID2, _ := Normalize([]byte(`{"event_type":"y","event_id":"abc"}`), src, now)
	if withID.Fingerprint != withID2.Fingerprint {
		t.Errorf("source-provided event_id should drive the fingerprint")
	}
}

func TestPartitionKey(t *testing.T) {
	ev := &Event{SourceID: "s1", SrcIP: "10.0.0.1"}
	if ev.PartitionKey() != "10.0.0.1" {
		t.Error("should key by src_ip")
	}
	ev.SrcIP = ""
	if ev.PartitionKey() != "s1" {
		t.Error("should fall back to source_id")
	}
}
