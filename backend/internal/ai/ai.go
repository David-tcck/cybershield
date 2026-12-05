// Package ai implements the Security Copilot: authorized context assembly,
// lexical retrieval over a curated knowledge base, a provider abstraction
// (mock + OpenAI-compatible), prompt-injection defenses, secret masking and
// evidence validation. AI output is advisory only; there are no tools and no
// remediation (FR-AI-007).
package ai

import (
	"context"
	"embed"
	"errors"
	"regexp"
	"sort"
	"strings"
	"time"
)

// Notice is attached to every answer (FR-AI-004).
const Notice = "AI-generated; verify before acting."

// Errors mapped to HTTP statuses by the API layer.
var (
	ErrDisabled    = errors.New("ai: disabled")
	ErrUnavailable = errors.New("ai: provider unavailable")
)

// Ref points at a record the answer relies on.
type Ref struct {
	Type  string `json:"type"` // event | alert | incident | knowledge
	ID    string `json:"id"`
	Label string `json:"label,omitempty"`
}

// Answer is the structured Copilot response (PRD §10.3).
type Answer struct {
	ConversationID         string    `json:"conversation_id,omitempty"`
	Summary                string    `json:"summary"`
	ConfirmedEvidence      []string  `json:"confirmed_evidence"`
	PossibleInterpretation []string  `json:"possible_interpretation"`
	RecommendedSteps       []string  `json:"recommended_steps"`
	Uncertainty            []string  `json:"uncertainty"`
	EvidenceRefs           []Ref     `json:"evidence_refs"`
	Notice                 string    `json:"notice"`
	Model                  ModelMeta `json:"model"`
	ReportMarkdown         string    `json:"report_markdown,omitempty"`
}

// ModelMeta records provider metadata and token usage (FR-AI-010).
type ModelMeta struct {
	Provider     string `json:"provider"`
	Name         string `json:"name"`
	InputTokens  int    `json:"input_tokens"`
	OutputTokens int    `json:"output_tokens"`
}

// AlertCtx, EventCtx and IncidentCtx are the only record data sent to a model.
type AlertCtx struct {
	ID              string         `json:"id"`
	Title           string         `json:"title"`
	Rule            string         `json:"rule"`
	RuleExplanation string         `json:"rule_explanation"`
	Severity        string         `json:"severity"`
	Status          string         `json:"status"`
	FirstSeen       time.Time      `json:"first_seen"`
	LastSeen        time.Time      `json:"last_seen"`
	Count           int            `json:"occurrence_count"`
	Entities        map[string]any `json:"entities"`
	Matched         map[string]any `json:"matched_values"`
}

type EventCtx struct {
	ID       string    `json:"id"`
	Type     string    `json:"event_type"`
	At       time.Time `json:"occurred_at"`
	SrcIP    string    `json:"src_ip,omitempty"`
	DstIP    string    `json:"dst_ip,omitempty"`
	DstPort  *int      `json:"dst_port,omitempty"`
	Username string    `json:"username,omitempty"`
	Action   string    `json:"action,omitempty"`
	Message  string    `json:"message,omitempty"`
}

type IncidentCtx struct {
	ID          string   `json:"id"`
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Severity    string   `json:"severity"`
	Status      string   `json:"status"`
	Notes       []string `json:"notes,omitempty"`
}

// Context is the authorized evidence assembled server-side (FR-AI-001).
type Context struct {
	Incident  *IncidentCtx `json:"incident,omitempty"`
	Alerts    []AlertCtx   `json:"alerts,omitempty"`
	Events    []EventCtx   `json:"events,omitempty"`
	Knowledge []Chunk      `json:"knowledge,omitempty"`
}

// Request is what a provider receives.
type Request struct {
	Task     string // summarize_alert | summarize_incident | incident_report | chat
	Question string
	Context  Context
}

// Provider generates an answer from a request.
type Provider interface {
	Name() string
	Generate(ctx context.Context, req Request) (Answer, error)
}

// ---------- secret masking (PRD §10.4) ----------

var maskers = []*regexp.Regexp{
	regexp.MustCompile(`(?i)\b(pass(?:word|wd)?|pwd|secret|token|api[_-]?key|access[_-]?key|authorization)\b(\s*[=:]\s*)("[^"]*"|'[^']*'|[^\s,;&]+)`),
	regexp.MustCompile(`(?i)\bbearer\s+[A-Za-z0-9._~+/=-]{8,}`),
	regexp.MustCompile(`\bAKIA[0-9A-Z]{16}\b`),
	regexp.MustCompile(`\bcsk_[0-9a-f]{16,}\b`),
	regexp.MustCompile(`(?s)-----BEGIN [A-Z ]*PRIVATE KEY-----.*?-----END [A-Z ]*PRIVATE KEY-----`),
}

// Mask redacts values that look like credentials before text leaves the process.
func Mask(s string) string {
	s = maskers[0].ReplaceAllString(s, "$1$2[REDACTED]")
	for _, re := range maskers[1:] {
		s = re.ReplaceAllString(s, "[REDACTED]")
	}
	return s
}

// ---------- knowledge base ----------

//go:embed knowledge/*.md
var kbFS embed.FS

// Chunk is one knowledge document.
type Chunk struct {
	ID    string `json:"id"`
	Title string `json:"title"`
	Text  string `json:"text"`
}

// Knowledge is a small lexical index over the embedded playbooks. A pgvector
// index replaces it when the PostgreSQL adapter lands (ADR-0005).
type Knowledge struct{ chunks []Chunk }

// LoadKnowledge reads the embedded documents.
func LoadKnowledge() *Knowledge {
	entries, _ := kbFS.ReadDir("knowledge")
	k := &Knowledge{}
	for _, e := range entries {
		b, err := kbFS.ReadFile("knowledge/" + e.Name())
		if err != nil {
			continue
		}
		text := string(b)
		title, _, _ := strings.Cut(strings.TrimPrefix(text, "# "), "\n")
		k.chunks = append(k.chunks, Chunk{ID: "kb:" + strings.TrimSuffix(e.Name(), ".md"), Title: strings.TrimSpace(title), Text: text})
	}
	return k
}

var wordRe = regexp.MustCompile(`[a-z0-9]{3,}`)

func tokens(s string) map[string]bool {
	out := map[string]bool{}
	for _, w := range wordRe.FindAllString(strings.ToLower(s), -1) {
		out[w] = true
	}
	return out
}

// Search returns up to n chunks ranked by query-term overlap.
func (k *Knowledge) Search(query string, n int) []Chunk {
	q := tokens(query)
	type scored struct {
		c Chunk
		s int
	}
	var hits []scored
	for _, c := range k.chunks {
		score := 0
		title := tokens(c.Title)
		for w := range tokens(c.Text) {
			if q[w] {
				score++
				if title[w] {
					score += 3
				}
			}
		}
		if score > 0 {
			hits = append(hits, scored{c, score})
		}
	}
	sort.Slice(hits, func(i, j int) bool {
		return hits[i].s > hits[j].s || (hits[i].s == hits[j].s && hits[i].c.ID < hits[j].c.ID)
	})
	out := []Chunk{}
	for i := 0; i < len(hits) && i < n; i++ {
		out = append(out, hits[i].c)
	}
	return out
}

// Steps extracts the bullet list from a playbook.
func (c Chunk) Steps() []string {
	var out []string
	for _, l := range strings.Split(c.Text, "\n") {
		if s, ok := strings.CutPrefix(strings.TrimSpace(l), "- "); ok {
			out = append(out, s)
		}
	}
	return out
}

// ---------- validation ----------

// Sanitize enforces the response contract on any provider output: only
// references that exist in the supplied context survive (the model cannot
// introduce evidence IDs), empty lists are normalized and the notice is set.
func Sanitize(a Answer, c Context) Answer {
	allowed := map[string]string{}
	if c.Incident != nil {
		allowed["incident:"+c.Incident.ID] = c.Incident.Title
	}
	for _, x := range c.Alerts {
		allowed["alert:"+x.ID] = x.Title
	}
	for _, x := range c.Events {
		allowed["event:"+x.ID] = x.Type
	}
	for _, x := range c.Knowledge {
		allowed["knowledge:"+x.ID] = x.Title
	}
	refs, seen := []Ref{}, map[string]bool{}
	for _, r := range a.EvidenceRefs {
		k := r.Type + ":" + r.ID
		if label, ok := allowed[k]; ok && !seen[k] {
			seen[k] = true
			refs = append(refs, Ref{Type: r.Type, ID: r.ID, Label: label})
		}
	}
	if dropped := len(a.EvidenceRefs) - len(refs); dropped > 0 {
		a.Uncertainty = append(a.Uncertainty, "Some references produced by the model did not match the supplied evidence and were removed.")
	}
	a.EvidenceRefs = refs
	clean := func(xs []string) []string {
		out := []string{}
		for _, x := range xs {
			if x = strings.TrimSpace(x); x != "" {
				out = append(out, x)
			}
		}
		return out
	}
	a.Summary = strings.TrimSpace(a.Summary)
	a.ConfirmedEvidence, a.PossibleInterpretation = clean(a.ConfirmedEvidence), clean(a.PossibleInterpretation)
	a.RecommendedSteps, a.Uncertainty = clean(a.RecommendedSteps), clean(a.Uncertainty)
	if a.Summary == "" {
		a.Summary = "The model returned no usable summary for the supplied evidence."
		a.Uncertainty = append(a.Uncertainty, "The provider response was empty or not in the expected structure.")
	}
	a.Notice = Notice
	return a
}
