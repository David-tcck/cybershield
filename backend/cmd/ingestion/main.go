// Command ingestion accepts security events from data sources and publishes
// them to Kafka (security-events-raw).
package main

import (
	"os"

	"github.com/cybershield/cybershield/backend/internal/platform/app"
)

func main() {
	a, err := app.New("ingestion", ":8081")
	if err != nil {
		os.Stderr.WriteString("config error: " + err.Error() + "\n")
		os.Exit(2)
	}
	a.SetMaxBody(a.Cfg.MaxBatchBodySize)
	a.AddDependencyChecks(true, true, true, false)

	// Phase 2: POST /api/v1/ingest/events and /events/batch are registered here.

	if err := a.Run(); err != nil {
		a.Log.Error("exit", "error", err)
		os.Exit(1)
	}
}
