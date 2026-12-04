package httpx

import (
	"encoding/json"
	"errors"
	"net/http"
)

// Error codes used in the JSON error envelope.
const (
	CodeValidation   = "VALIDATION_ERROR"
	CodeUnauth       = "UNAUTHENTICATED"
	CodeForbidden    = "FORBIDDEN"
	CodeNotFound     = "NOT_FOUND"
	CodeConflict     = "CONFLICT"
	CodeRateLimited  = "RATE_LIMITED"
	CodeTooLarge     = "PAYLOAD_TOO_LARGE"
	CodeUnavailable  = "SERVICE_UNAVAILABLE"
	CodeInternal     = "INTERNAL"
	CodeMethodNotAll = "METHOD_NOT_ALLOWED"
)

// FieldIssue describes one validation problem.
type FieldIssue struct {
	Field string `json:"field"`
	Issue string `json:"issue"`
}

// APIError is a client-safe error rendered as the standard envelope.
type APIError struct {
	Status  int          `json:"-"`
	Code    string       `json:"code"`
	Message string       `json:"message"`
	Details []FieldIssue `json:"details"`
}

func (e *APIError) Error() string { return e.Code + ": " + e.Message }

// NewError builds an APIError.
func NewError(status int, code, msg string, details ...FieldIssue) *APIError {
	if details == nil {
		details = []FieldIssue{}
	}
	return &APIError{Status: status, Code: code, Message: msg, Details: details}
}

type envelope struct {
	Error struct {
		*APIError
		RequestID string `json:"request_id,omitempty"`
	} `json:"error"`
}

// WriteError renders err as the JSON error envelope. Non-APIError values become
// a generic 500 so internal details (stack traces, SQL) never reach clients.
func WriteError(w http.ResponseWriter, r *http.Request, err error) {
	var apiErr *APIError
	if !errors.As(err, &apiErr) {
		apiErr = NewError(http.StatusInternalServerError, CodeInternal, "An internal error occurred.")
	}
	var env envelope
	env.Error.APIError = apiErr
	env.Error.RequestID = RequestID(r.Context())
	WriteJSON(w, apiErr.Status, env)
}

// WriteJSON writes v as JSON with the given status.
func WriteJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

// DecodeJSON decodes a request body strictly (unknown fields rejected when strict).
func DecodeJSON(r *http.Request, dst any, strict bool) error {
	dec := json.NewDecoder(r.Body)
	if strict {
		dec.DisallowUnknownFields()
	}
	if err := dec.Decode(dst); err != nil {
		var mbe *http.MaxBytesError
		if errors.As(err, &mbe) {
			return NewError(http.StatusRequestEntityTooLarge, CodeTooLarge, "Request body is too large.")
		}
		return NewError(http.StatusBadRequest, CodeValidation, "Request body is not valid JSON.", FieldIssue{Field: "body", Issue: err.Error()})
	}
	if dec.More() {
		return NewError(http.StatusBadRequest, CodeValidation, "Request body must contain a single JSON value.")
	}
	return nil
}
