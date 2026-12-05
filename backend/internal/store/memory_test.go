package store

import (
	"fmt"
	"testing"
	"time"

	"github.com/cybershield/cybershield/backend/internal/ingest"
)

func TestEventIndexIsIdempotentAndBounded(t *testing.T) {
	m := NewMemory(100)
	base := time.Date(2026, 12, 5, 0, 0, 0, 0, time.UTC)
	for i := 0; i < 500; i++ {
		ev := ingest.Event{EventID: fmt.Sprint("e", i), EventType: "x", OccurredAt: base.Add(time.Duration(i) * time.Second)}
		if !m.IndexEvent(ev) {
			t.Fatalf("first index of %s should report created", ev.EventID)
		}
		if m.IndexEvent(ev) {
			t.Fatal("re-indexing the same event_id must be a no-op")
		}
	}
	_, total := m.SearchEvents(EventQuery{})
	if total < 100 || total > 110 {
		t.Fatalf("retention should keep ~100 newest events, kept %d", total)
	}
	if _, err := m.EventByID("e0"); err == nil {
		t.Error("oldest event should have been evicted")
	}
	if _, err := m.EventByID("e499"); err != nil {
		t.Error("newest event must be retained")
	}
}

func TestSearchPaginationIsStable(t *testing.T) {
	m := NewMemory(0)
	ts := time.Date(2026, 12, 5, 0, 0, 0, 0, time.UTC)
	for i := 0; i < 25; i++ { // identical timestamps: order must still be deterministic
		m.IndexEvent(ingest.Event{EventID: fmt.Sprintf("e%02d", i), EventType: "x", OccurredAt: ts, SrcIP: "10.0.0.1"})
	}
	seen := map[string]bool{}
	for p := 1; p <= 3; p++ {
		items, total := m.SearchEvents(EventQuery{SrcIP: "10.0.0.1", Page: p, PageSize: 10})
		if total != 25 {
			t.Fatalf("total %d", total)
		}
		for _, e := range items {
			if seen[e.EventID] {
				t.Fatalf("event %s appeared on two pages", e.EventID)
			}
			seen[e.EventID] = true
		}
	}
	if len(seen) != 25 {
		t.Errorf("pages covered %d of 25 events", len(seen))
	}
}
