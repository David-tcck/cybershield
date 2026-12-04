package app

import (
	"context"
	"encoding/json"
	"errors"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func newTestApp(t *testing.T) *App {
	t.Helper()
	t.Setenv("APP_ENV", "test")
	t.Setenv("LOG_LEVEL", "error")
	a, err := New("test-svc", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	return a
}

func TestHealthAndReady(t *testing.T) {
	a := newTestApp(t)
	h := a.Handler()

	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/health", nil))
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"status":"ok"`) {
		t.Fatalf("/health = %d %s", rec.Code, rec.Body)
	}
	if rec.Header().Get("X-Request-ID") == "" {
		t.Error("missing X-Request-ID")
	}
	if rec.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Error("missing security headers")
	}

	a.Health.Add("db", func(context.Context) error { return errors.New("connection refused") })
	rec = httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/ready", nil))
	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("/ready with failing check = %d", rec.Code)
	}
	var rep struct {
		Status string
		Checks map[string]struct{ Status, Error string }
	}
	_ = json.Unmarshal(rec.Body.Bytes(), &rep)
	if rep.Status != "down" || rep.Checks["db"].Status != "down" {
		t.Errorf("unexpected report %+v", rep)
	}
}

func TestReadyCheckTimeout(t *testing.T) {
	t.Setenv("READY_CHECK_TIMEOUT", "50ms")
	a := newTestApp(t)
	a.Health.Add("slow", func(ctx context.Context) error { <-ctx.Done(); return ctx.Err() })
	start := time.Now()
	rec := httptest.NewRecorder()
	a.Handler().ServeHTTP(rec, httptest.NewRequest("GET", "/ready", nil))
	if rec.Code != 503 || time.Since(start) > time.Second {
		t.Errorf("slow check should time out quickly; code=%d took=%s", rec.Code, time.Since(start))
	}
}

func TestErrorEnvelopeAndNotFound(t *testing.T) {
	a := newTestApp(t)
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/nope", nil)
	req.Header.Set("X-Request-ID", "abc-123")
	a.Handler().ServeHTTP(rec, req)
	if rec.Code != 404 {
		t.Fatalf("code %d", rec.Code)
	}
	var env map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &env); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(rec.Body.String(), `"code":"NOT_FOUND"`) || !strings.Contains(rec.Body.String(), `"request_id":"abc-123"`) {
		t.Errorf("bad envelope: %s", rec.Body)
	}
	if !strings.Contains(rec.Body.String(), `"details":[]`) {
		t.Errorf("details should be an empty array: %s", rec.Body)
	}
}

func TestInvalidRequestIDIsReplaced(t *testing.T) {
	a := newTestApp(t)
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/health", nil)
	req.Header.Set("X-Request-ID", "bad id\nwith newline")
	a.Handler().ServeHTTP(rec, req)
	if got := rec.Header().Get("X-Request-ID"); got == "" || strings.ContainsAny(got, " \n") {
		t.Errorf("request id not sanitized: %q", got)
	}
}

func TestPanicIsRecoveredWithoutLeakingDetails(t *testing.T) {
	a := newTestApp(t)
	a.Mux.HandleFunc("GET /boom", func(http.ResponseWriter, *http.Request) { panic("secret db password=hunter2") })
	rec := httptest.NewRecorder()
	a.Handler().ServeHTTP(rec, httptest.NewRequest("GET", "/boom", nil))
	if rec.Code != 500 || strings.Contains(rec.Body.String(), "hunter2") {
		t.Errorf("panic leaked or wrong code: %d %s", rec.Code, rec.Body)
	}
}

func TestBodyLimit(t *testing.T) {
	a := newTestApp(t)
	a.SetMaxBody(10)
	a.Mux.HandleFunc("POST /echo", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(204) })
	rec := httptest.NewRecorder()
	a.Handler().ServeHTTP(rec, httptest.NewRequest("POST", "/echo", strings.NewReader(strings.Repeat("x", 100))))
	if rec.Code != http.StatusRequestEntityTooLarge {
		t.Errorf("code %d", rec.Code)
	}
}

func TestMetricsExposeRequests(t *testing.T) {
	a := newTestApp(t)
	h := a.Handler()
	h.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/health", nil))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest("GET", "/metrics", nil))
	body := rec.Body.String()
	for _, want := range []string{
		`http_requests_total{method="GET",route="GET /health",status="200"} 1`,
		`http_request_duration_seconds_count{method="GET",route="GET /health"} 1`,
		`# TYPE http_request_duration_seconds histogram`,
	} {
		if !strings.Contains(body, want) {
			t.Errorf("metrics missing %q\n%s", want, body)
		}
	}
}

func TestGracefulShutdownDrainsAndStopsWorkers(t *testing.T) {
	a := newTestApp(t)
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	workerStopped := make(chan struct{})
	worker := func(ctx context.Context) error { <-ctx.Done(); close(workerStopped); return nil }

	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- a.RunContext(ctx, ln, worker) }()

	url := "http://" + ln.Addr().String()
	deadline := time.Now().Add(2 * time.Second)
	for {
		resp, err := http.Get(url + "/health")
		if err == nil {
			resp.Body.Close()
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("server did not start")
		}
		time.Sleep(20 * time.Millisecond)
	}

	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("RunContext returned %v", err)
		}
	case <-time.After(5 * time.Second):
		t.Fatal("shutdown timed out")
	}
	select {
	case <-workerStopped:
	default:
		t.Error("worker was not stopped")
	}
	rep := a.Health.Evaluate(context.Background())
	if rep.Status != "down" {
		t.Error("readiness should report draining after shutdown starts")
	}
}

func TestWorkerFailureStopsApp(t *testing.T) {
	a := newTestApp(t)
	ln, _ := net.Listen("tcp", "127.0.0.1:0")
	err := a.RunContext(context.Background(), ln, func(context.Context) error { return errors.New("kafka lost") })
	if err == nil || !strings.Contains(err.Error(), "kafka lost") {
		t.Errorf("want worker error, got %v", err)
	}
}

func TestHostPortFromURL(t *testing.T) {
	cases := map[string]string{
		"postgres://u:p@db:5432/cs?sslmode=disable": "db:5432",
		"postgres://u:p@db/cs":                      "db:5432",
		"http://opensearch:9200":                    "opensearch:9200",
		"http://opensearch":                         "opensearch:9200",
	}
	for in, want := range cases {
		def := "5432"
		if strings.HasPrefix(in, "http") {
			def = "9200"
		}
		if got := hostPortFromURL(in, def); got != want {
			t.Errorf("%s => %s, want %s", in, got, want)
		}
	}
}
