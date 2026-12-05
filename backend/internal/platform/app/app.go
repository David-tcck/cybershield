// Package app wires the common pieces every binary needs: config, logger,
// metrics, health endpoints, HTTP server and signal-driven graceful shutdown.
package app

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"github.com/cybershield/cybershield/backend/internal/platform/config"
	"github.com/cybershield/cybershield/backend/internal/platform/health"
	"github.com/cybershield/cybershield/backend/internal/platform/httpx"
	"github.com/cybershield/cybershield/backend/internal/platform/logging"
	"github.com/cybershield/cybershield/backend/internal/platform/metrics"
)

// App is the per-binary runtime.
type App struct {
	Cfg     config.Common
	Log     *slog.Logger
	Metrics *metrics.Registry
	HTTP    *metrics.HTTPMetrics
	Health  *health.Registry
	Mux     *http.ServeMux
	// Fallback handles requests no route matched (e.g. the SPA). Default: 404 envelope.
	Fallback http.Handler
	bodyMax  int64
}

// New loads config and builds the shared components.
func New(service, defaultAddr string) (*App, error) {
	cfg, err := config.LoadCommon(service, defaultAddr)
	if err != nil {
		return nil, err
	}
	log := logging.New(os.Stdout, service, cfg.Version, cfg.LogLevel)
	slog.SetDefault(log)
	reg := metrics.NewRegistry()
	a := &App{
		Cfg:     cfg,
		Log:     log,
		Metrics: reg,
		HTTP:    metrics.NewHTTPMetrics(reg),
		Health:  health.New(service, cfg.Version, cfg.ReadyCheckTTL),
		Mux:     http.NewServeMux(),
		bodyMax: cfg.MaxBodyBytes,
	}
	a.Mux.Handle("GET /health", a.Health.LiveHandler())
	a.Mux.Handle("GET /ready", a.Health.ReadyHandler())
	a.Mux.Handle("GET /metrics", reg.Handler())
	a.Mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if a.Fallback != nil {
			a.Fallback.ServeHTTP(w, r)
			return
		}
		httpx.WriteError(w, r, httpx.NewError(http.StatusNotFound, httpx.CodeNotFound, "Route not found."))
	})
	return a, nil
}

// SetMaxBody overrides the default request body limit (e.g. ingestion batch).
func (a *App) SetMaxBody(n int64) { a.bodyMax = n }

// AddDependencyChecks registers TCP readiness checks for configured
// dependencies. Real client pings replace these as clients are wired.
func (a *App) AddDependencyChecks(postgres, redis, kafka, opensearch bool) {
	if postgres && a.Cfg.PostgresURL != "" {
		if hp := hostPortFromURL(a.Cfg.PostgresURL, "5432"); hp != "" {
			a.Health.Add("postgres", health.TCPCheck(hp))
		}
	}
	if redis && a.Cfg.RedisAddr != "" {
		a.Health.Add("redis", health.TCPCheck(a.Cfg.RedisAddr))
	}
	if kafka && len(a.Cfg.KafkaBrokers) > 0 {
		a.Health.Add("kafka", health.TCPCheck(a.Cfg.KafkaBrokers[0]))
	}
	if opensearch && a.Cfg.OpenSearchURL != "" {
		if hp := hostPortFromURL(a.Cfg.OpenSearchURL, "9200"); hp != "" {
			a.Health.Add("opensearch", health.TCPCheck(hp))
		}
	}
}

// Handler returns the mux wrapped in the standard middleware chain.
func (a *App) Handler() http.Handler {
	return httpx.Chain(a.Mux,
		httpx.WithRequestID(a.Log),
		httpx.AccessLog(a.HTTP.Observe),
		httpx.Recover(),
		httpx.SecurityHeaders(),
		httpx.LimitBody(a.bodyMax),
	)
}

// Run serves HTTP and runs optional background workers until SIGINT/SIGTERM.
// On shutdown readiness flips to "draining" first, then the server and workers stop.
func (a *App) Run(workers ...func(ctx context.Context) error) error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	return a.RunContext(ctx, nil, workers...)
}

// RunContext is Run with an explicit context and optional listener (for tests).
func (a *App) RunContext(ctx context.Context, ln net.Listener, workers ...func(ctx context.Context) error) error {
	srv := httpx.NewServer(a.Cfg.HTTPAddr, a.Handler())
	wctx, cancelWorkers := context.WithCancel(ctx)
	defer cancelWorkers()

	errCh := make(chan error, len(workers))
	for _, w := range workers {
		go func(w func(context.Context) error) { errCh <- w(wctx) }(w)
	}

	httpErr := make(chan error, 1)
	go func() {
		<-ctx.Done()
		a.Health.SetDraining()
	}()
	go func() { httpErr <- httpx.Run(ctx, a.Log, srv, ln, a.Cfg.ShutdownTTL) }()

	remaining := len(workers)
	var firstErr error
	select {
	case firstErr = <-httpErr:
		httpErr = nil
	case werr := <-errCh:
		remaining--
		if ctx.Err() == nil {
			// A worker exited on its own while we were running: fatal, so the
			// orchestrator restarts the process.
			if werr == nil {
				werr = fmt.Errorf("worker exited unexpectedly")
			}
			a.Log.Error("worker failed", "error", werr)
			firstErr = werr
		} else if werr != nil && !errors.Is(werr, context.Canceled) {
			firstErr = werr
		}
	}

	// Orderly teardown: stop workers, wait for them and for the HTTP server.
	cancelWorkers()
	for ; remaining > 0; remaining-- {
		if werr := <-errCh; werr != nil && firstErr == nil && !errors.Is(werr, context.Canceled) {
			firstErr = werr
		}
	}
	if httpErr != nil {
		if ctx.Err() == nil {
			// Shutdown triggered by a worker failure: stop the server too.
			sctx, cancel := context.WithTimeout(context.Background(), a.Cfg.ShutdownTTL)
			_ = srv.Shutdown(sctx)
			cancel()
		}
		if herr := <-httpErr; herr != nil && firstErr == nil {
			firstErr = herr
		}
	}
	a.Log.Info("stopped")
	return firstErr
}

func hostPortFromURL(raw, defPort string) string {
	s := raw
	if i := strings.Index(s, "://"); i >= 0 {
		s = s[i+3:]
	}
	if i := strings.LastIndex(s, "@"); i >= 0 {
		s = s[i+1:]
	}
	if i := strings.IndexAny(s, "/?"); i >= 0 {
		s = s[:i]
	}
	if s == "" {
		return ""
	}
	if _, _, err := net.SplitHostPort(s); err != nil {
		return net.JoinHostPort(s, defPort)
	}
	return s
}
