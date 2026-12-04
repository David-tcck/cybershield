// Command event-processor consumes security-events-raw, normalizes/enriches,
// indexes into OpenSearch and publishes security-events-normalized.
// It exposes /health, /ready and /metrics on its own port.
package main

import (
	"context"
	"os"

	"github.com/cybershield/cybershield/backend/internal/platform/app"
)

func main() {
	a, err := app.New("event-processor", ":9101")
	if err != nil {
		os.Stderr.WriteString("config error: " + err.Error() + "\n")
		os.Exit(2)
	}
	a.AddDependencyChecks(false, false, true, true)

	consumer := func(ctx context.Context) error {
		// Phase 2: Kafka consumer group "event-processor" runs here.
		a.Log.Info("consumer not wired yet; idling until shutdown")
		<-ctx.Done()
		return nil
	}
	if err := a.Run(consumer); err != nil {
		a.Log.Error("exit", "error", err)
		os.Exit(1)
	}
}
