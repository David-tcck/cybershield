// Command detection-worker consumes security-events-normalized, evaluates
// enabled rules with Redis-backed windows and upserts alerts in PostgreSQL.
package main

import (
	"context"
	"os"

	"github.com/cybershield/cybershield/backend/internal/platform/app"
)

func main() {
	a, err := app.New("detection-worker", ":9102")
	if err != nil {
		os.Stderr.WriteString("config error: " + err.Error() + "\n")
		os.Exit(2)
	}
	a.AddDependencyChecks(true, true, true, false)

	worker := func(ctx context.Context) error {
		// Phase 3: Kafka consumer group "detection-worker" runs here.
		a.Log.Info("detection loop not wired yet; idling until shutdown")
		<-ctx.Done()
		return nil
	}
	if err := a.Run(worker); err != nil {
		a.Log.Error("exit", "error", err)
		os.Exit(1)
	}
}
