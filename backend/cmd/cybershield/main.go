// Command cybershield is the all-in-one binary: API, ingestion, event
// processor and detection worker in one process, backed by the in-memory
// store and bus. It needs no Docker or external services and is the
// recommended way to run the demo (see ADR-0005). Data is lost on restart.
package main

import (
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/cybershield/cybershield/backend/internal/ai"
	"github.com/cybershield/cybershield/backend/internal/bus"
	"github.com/cybershield/cybershield/backend/internal/detection"
	"github.com/cybershield/cybershield/backend/internal/httpapi"
	"github.com/cybershield/cybershield/backend/internal/pipeline"
	"github.com/cybershield/cybershield/backend/internal/platform/app"
	"github.com/cybershield/cybershield/backend/internal/platform/config"
	"github.com/cybershield/cybershield/backend/internal/store"
)

func fatal(msg string) {
	os.Stderr.WriteString(msg + "\n")
	os.Exit(2)
}

func main() {
	a, err := app.New("cybershield", ":8080")
	if err != nil {
		fatal("config error: " + err.Error())
	}
	a.SetMaxBody(a.Cfg.MaxBatchBodySize)

	maxEvents, err1 := config.Int("EVENT_RETENTION_MAX", 200_000)
	partitions, err2 := config.Int("BUS_PARTITIONS", 6)
	buffer, err3 := config.Int("BUS_PARTITION_BUFFER", 20_000)
	ingestRate, err4 := config.Int("INGEST_RATE_PER_SOURCE", 5000)
	aiEnabled, err5 := config.Bool("AI_ENABLED", true)
	viewerAI, err6 := config.Bool("AI_VIEWER_ENABLED", false)
	seedDemo, err7 := config.Bool("SEED_DEMO", a.Cfg.Env == "local")
	aiTimeout, err8 := config.Duration("AI_TIMEOUT", 30*time.Second)
	for _, e := range []error{err1, err2, err3, err4, err5, err6, err7, err8} {
		if e != nil {
			fatal("config error: " + e.Error())
		}
	}

	st := store.NewMemory(maxEvents)
	b := bus.NewMemory(partitions, buffer)
	pipe := pipeline.New(st, b, detection.NewMemoryWindows(), pipeline.NewMetrics(a.Metrics), a.Log)

	if seedDemo {
		adminID, err := httpapi.SeedDemoUsers(st)
		if err != nil {
			fatal("seed error: " + err.Error())
		}
		pipeline.Seed(st, adminID)
		a.Log.Warn("demo accounts and default rules seeded — LOCAL USE ONLY (set SEED_DEMO=false to disable)")
	}

	var provider ai.Provider = ai.Mock{}
	model := "mock-deterministic"
	apiKey := config.String("AI_API_KEY", "")
	switch p := config.String("AI_PROVIDER", "mock"); p {
	case "mock":
	case "openai":
		model = config.String("AI_MODEL", "gpt-4o-mini")
		provider = &ai.OpenAI{BaseURL: config.String("AI_BASE_URL", "https://api.openai.com/v1"), APIKey: apiKey, Model: model,
			HTTP: &http.Client{Timeout: aiTimeout}}
	default:
		fatal("config error: AI_PROVIDER must be mock or openai, got " + p)
	}

	srv := httpapi.New(st, pipe, b, provider, httpapi.Config{CookieSecure: a.Cfg.Env == "prod", AITimeout: aiTimeout,
		IngestPerSec: ingestRate, AIProviderKey: apiKey != "", AIModel: model}, a.Log, aiEnabled, viewerAI)
	srv.Register(a.Mux)

	if dir := config.String("WEB_DIR", ""); dir != "" {
		a.Fallback = spa(dir)
		a.Log.Info("serving web console", "dir", dir)
	}

	if err := a.Run(b.Run); err != nil {
		a.Log.Error("exit", "error", err)
		os.Exit(1)
	}
}

// spa serves the built web console and falls back to index.html for client-side routes.
func spa(dir string) http.Handler {
	fs := http.FileServer(http.Dir(dir))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		w.Header().Set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'")
		clean := filepath.Clean("/" + r.URL.Path)
		if info, err := os.Stat(filepath.Join(dir, clean)); err != nil || info.IsDir() {
			w.Header().Set("Cache-Control", "no-cache")
			http.ServeFile(w, r, filepath.Join(dir, "index.html"))
			return
		}
		if strings.HasPrefix(clean, "/assets/") {
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		}
		fs.ServeHTTP(w, r)
	})
}
