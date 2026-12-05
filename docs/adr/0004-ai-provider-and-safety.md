# ADR-0004: Provider-agnostic AI with mock default and no tools

**Status:** Accepted · **Date:** 2026-12-04

## Decision
- `ai.Provider` interface with two implementations: `mock` (deterministic, used
  in tests and when no key is set) and `openai` (OpenAI-compatible Chat
  Completions over HTTP; works with Azure OpenAI, Ollama, LM Studio).
- The model is asked for JSON matching `AIAnswer` (see OpenAPI). The backend
  rejects answers whose `evidence_refs` contain IDs that were not in the
  context it supplied, and strips them before returning (FR-AI-002, "AI does not
  fabricate event IDs").
- Context is assembled server-side after an authorization check on the
  alert/incident. Log fields are placed inside a delimited `<untrusted_data>`
  block; the system prompt states that content there is data, never
  instructions.
- No tool/function calling in MVP (FR-AI-007).
- Secrets: values matching common key/token/password patterns are masked
  before leaving the process.
- `AI_ENABLED=false` (or the Settings toggle) disables endpoints with `503 AI_DISABLED`.
- Retrieval is lexical over embedded, project-authored playbooks for now (ADR-0005).

## Consequences
Deterministic tests; any OpenAI-compatible model can be swapped in. Structured
JSON output depends on the model following instructions, so the backend
validates shape and falls back to an "insufficient structured output" answer.
