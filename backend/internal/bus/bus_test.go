package bus

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func run(t *testing.T, b *Memory) {
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() { _ = b.Run(ctx); close(done) }()
	t.Cleanup(func() { cancel(); <-done })
}

func TestPerKeyOrderingAcrossPartitions(t *testing.T) {
	b := NewMemory(8, 1000)
	var mu sync.Mutex
	got := map[string][]string{}
	b.Subscribe("t", "g", func(_ context.Context, m Message) error {
		mu.Lock()
		got[m.Key] = append(got[m.Key], string(m.Value))
		mu.Unlock()
		return nil
	})
	run(t, b)
	for i := 0; i < 200; i++ {
		for _, k := range []string{"10.0.0.1", "10.0.0.2", "10.0.0.3"} {
			if err := b.Publish(context.Background(), "t", k, []byte(fmt.Sprint(i))); err != nil {
				t.Fatal(err)
			}
		}
	}
	if !b.WaitIdle(5 * time.Second) {
		t.Fatal("not idle")
	}
	for k, vs := range got {
		for i, v := range vs {
			if v != fmt.Sprint(i) {
				t.Fatalf("key %s out of order at %d: %s", k, i, v)
			}
		}
	}
	if len(got) != 3 || len(got["10.0.0.1"]) != 200 {
		t.Fatalf("lost messages: %d keys", len(got))
	}
}

func TestRetryThenDLQAndPermanent(t *testing.T) {
	b := NewMemory(1, 10)
	b.Backoff = time.Millisecond
	var transient, poison atomic.Int32
	b.Subscribe("t", "g", func(_ context.Context, m Message) error {
		switch string(m.Value) {
		case "flaky": // succeeds on the 3rd attempt
			if transient.Add(1) < 3 {
				return errors.New("downstream unavailable")
			}
			return nil
		case "poison":
			poison.Add(1)
			return Permanent(errors.New("bad payload"))
		case "always":
			return errors.New("still down")
		case "panic":
			panic("boom")
		}
		return nil
	})
	run(t, b)
	for _, v := range []string{"flaky", "poison", "always", "panic", "ok"} {
		_ = b.Publish(context.Background(), "t", "k", []byte(v))
	}
	if !b.WaitIdle(5 * time.Second) {
		t.Fatal("not idle")
	}
	st := b.Stats()
	if transient.Load() != 3 || poison.Load() != 1 {
		t.Errorf("attempts: flaky=%d (want 3) poison=%d (want 1, no retries)", transient.Load(), poison.Load())
	}
	if st.DLQ != 3 || st.Groups[0].Processed != 2 || st.Groups[0].Failed != 3 {
		t.Errorf("stats %+v", st)
	}
	dl := b.DeadLetters()
	if len(dl) != 3 || dl[1].Attempts != 3 || dl[0].Error != "bad payload" {
		t.Errorf("dead letters %+v", dl)
	}
}

func TestBackpressure(t *testing.T) {
	b := NewMemory(1, 2)
	b.Subscribe("t", "g", func(context.Context, Message) error { return nil })
	// not running: buffer fills
	for i := 0; i < 2; i++ {
		if err := b.Publish(context.Background(), "t", "k", nil); err != nil {
			t.Fatal(err)
		}
	}
	if err := b.Publish(context.Background(), "t", "k", nil); !errors.Is(err, ErrFull) {
		t.Fatalf("want ErrFull, got %v", err)
	}
	if st := b.Stats(); st.Groups[0].Lag != 2 {
		t.Errorf("lag should be 2, got %+v", st.Groups)
	}
}
