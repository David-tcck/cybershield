// Package bus defines the event-bus port used by the pipeline and an
// in-memory implementation with Kafka-like semantics: keyed partitions
// (per-key ordering), consumer groups, bounded retries and a dead-letter
// queue. A Kafka adapter implements the same Bus interface (see ADR-0005).
package bus

import (
	"context"
	"errors"
	"hash/fnv"
	"sort"
	"sync"
	"sync/atomic"
	"time"
)

// Topic names (PRD §7.5).
const (
	TopicRaw        = "security-events-raw"
	TopicNormalized = "security-events-normalized"
	TopicDetections = "security-detections"
	TopicAlerts     = "security-alerts"
	TopicDLQ        = "security-events-dlq"
)

// ErrFull is returned by Publish when a partition buffer is full (backpressure).
var ErrFull = errors.New("bus: partition buffer full")

// Message is one record.
type Message struct {
	Topic    string
	Key      string
	Value    []byte
	Attempts int
	Error    string // set on DLQ messages
}

// Handler processes a message. Returning an error triggers a retry; wrap with
// Permanent to skip retries and dead-letter immediately (poison message).
type Handler func(ctx context.Context, m Message) error

type permanent struct{ error }

// Permanent marks err as non-retryable.
func Permanent(err error) error { return permanent{err} }

// Bus is the port implemented by Memory (and later Kafka).
type Bus interface {
	Publish(ctx context.Context, topic, key string, value []byte) error
	Subscribe(topic, group string, h Handler)
	Run(ctx context.Context) error
	Stats() Stats
}

// GroupStats describes one consumer group on a topic.
type GroupStats struct {
	Topic     string `json:"topic"`
	Group     string `json:"group"`
	Lag       int    `json:"lag"`
	Processed int64  `json:"processed"`
	Failed    int64  `json:"failed"`
}

// Stats is a snapshot of bus health.
type Stats struct {
	Published map[string]int64 `json:"published"`
	Groups    []GroupStats     `json:"groups"`
	DLQ       int64            `json:"dlq"`
}

type group struct {
	topic, name       string
	h                 Handler
	parts             []chan Message
	processed, failed atomic.Int64
	pending           atomic.Int64 // published but not yet fully handled
}

// Memory is an in-process Bus.
type Memory struct {
	mu          sync.RWMutex
	groups      map[string][]*group
	published   map[string]*atomic.Int64
	partitions  int
	buffer      int
	MaxAttempts int
	Backoff     time.Duration
	dlqMu       sync.Mutex
	dlq         []Message
	dlqCount    atomic.Int64
}

// NewMemory creates a bus with the given partitions per topic and buffer per partition.
func NewMemory(partitions, buffer int) *Memory {
	return &Memory{groups: map[string][]*group{}, published: map[string]*atomic.Int64{}, partitions: max(1, partitions),
		buffer: max(1, buffer), MaxAttempts: 3, Backoff: 100 * time.Millisecond}
}

func (b *Memory) counter(topic string) *atomic.Int64 {
	b.mu.RLock()
	c := b.published[topic]
	b.mu.RUnlock()
	if c == nil {
		b.mu.Lock()
		if c = b.published[topic]; c == nil {
			c = new(atomic.Int64)
			b.published[topic] = c
		}
		b.mu.Unlock()
	}
	return c
}

// Subscribe registers a consumer group. Call before Run.
func (b *Memory) Subscribe(topic, name string, h Handler) {
	g := &group{topic: topic, name: name, h: h, parts: make([]chan Message, b.partitions)}
	for i := range g.parts {
		g.parts[i] = make(chan Message, b.buffer)
	}
	b.mu.Lock()
	b.groups[topic] = append(b.groups[topic], g)
	b.mu.Unlock()
}

// Publish routes by hash(key) so one key always lands on one partition.
func (b *Memory) Publish(_ context.Context, topic, key string, value []byte) error {
	h := fnv.New32a()
	h.Write([]byte(key))
	idx := int(h.Sum32() % uint32(b.partitions))
	b.mu.RLock()
	gs := b.groups[topic]
	b.mu.RUnlock()
	msg := Message{Topic: topic, Key: key, Value: value}
	for _, g := range gs {
		g.pending.Add(1) // counted before the send so lag never under-reports
		select {
		case g.parts[idx] <- msg:
		default:
			g.pending.Add(-1)
			return ErrFull
		}
	}
	b.counter(topic).Add(1)
	return nil
}

// Run consumes until ctx is cancelled.
func (b *Memory) Run(ctx context.Context) error {
	var wg sync.WaitGroup
	b.mu.RLock()
	for _, gs := range b.groups {
		for _, g := range gs {
			for _, ch := range g.parts {
				wg.Add(1)
				go func(g *group, ch chan Message) {
					defer wg.Done()
					for {
						select {
						case <-ctx.Done():
							return
						case m := <-ch:
							b.handle(ctx, g, m)
							g.pending.Add(-1)
						}
					}
				}(g, ch)
			}
		}
	}
	b.mu.RUnlock()
	wg.Wait()
	return nil
}

func (b *Memory) handle(ctx context.Context, g *group, m Message) {
	var err error
	for attempt := 1; attempt <= b.MaxAttempts; attempt++ {
		m.Attempts = attempt
		if err = safe(ctx, g.h, m); err == nil {
			g.processed.Add(1)
			return
		}
		var p permanent
		if errors.As(err, &p) || attempt == b.MaxAttempts {
			break
		}
		select { // exponential backoff: Backoff, 4x, 16x
		case <-ctx.Done():
			return
		case <-time.After(b.Backoff << (2 * (attempt - 1))):
		}
	}
	g.failed.Add(1)
	m.Error, m.Topic = err.Error(), TopicDLQ
	b.dlqMu.Lock()
	if len(b.dlq) < 1000 {
		b.dlq = append(b.dlq, m)
	}
	b.dlqMu.Unlock()
	b.dlqCount.Add(1)
}

func safe(ctx context.Context, h Handler, m Message) (err error) {
	defer func() {
		if v := recover(); v != nil {
			err = Permanent(errors.New("handler panic"))
		}
	}()
	return h(ctx, m)
}

// Stats implements Bus.
func (b *Memory) Stats() Stats {
	b.mu.RLock()
	defer b.mu.RUnlock()
	s := Stats{Published: map[string]int64{}, DLQ: b.dlqCount.Load(), Groups: []GroupStats{}}
	for t, c := range b.published {
		s.Published[t] = c.Load()
	}
	topics := make([]string, 0, len(b.groups))
	for t := range b.groups {
		topics = append(topics, t)
	}
	sort.Slice(topics, func(i, j int) bool { return topicOrder(topics[i]) < topicOrder(topics[j]) })
	for _, t := range topics {
		for _, g := range b.groups[t] {
			s.Groups = append(s.Groups, GroupStats{Topic: t, Group: g.name, Lag: int(g.pending.Load()), Processed: g.processed.Load(), Failed: g.failed.Load()})
		}
	}
	return s
}

// topicOrder lists pipeline topics in flow order, then any others by name.
func topicOrder(t string) string {
	for i, known := range []string{TopicRaw, TopicNormalized, TopicDetections, TopicAlerts} {
		if t == known {
			return string(rune('0' + i))
		}
	}
	return "9" + t
}

// DeadLetters returns a copy of retained DLQ messages (at most 1000).
func (b *Memory) DeadLetters() []Message {
	b.dlqMu.Lock()
	defer b.dlqMu.Unlock()
	return append([]Message(nil), b.dlq...)
}

// WaitIdle blocks until every group has zero lag or the timeout passes (tests, demos).
func (b *Memory) WaitIdle(timeout time.Duration) bool {
	deadline := time.Now().Add(timeout)
	for time.Now().Before(deadline) {
		idle := true
		for _, g := range b.Stats().Groups {
			if g.Lag > 0 {
				idle = false
			}
		}
		if idle {
			return true
		}
		time.Sleep(5 * time.Millisecond)
	}
	return false
}
