// Command api serves the analyst-facing REST API (/api/v1) and AI endpoints.
package main

import (
	"net/http"
	"os"

	"github.com/cybershield/cybershield/backend/internal/platform/app"
	"github.com/cybershield/cybershield/backend/internal/platform/httpx"
)

func main() {
	a, err := app.New("api", ":8080")
	if err != nil {
		os.Stderr.WriteString("config error: " + err.Error() + "\n")
		os.Exit(2)
	}
	a.AddDependencyChecks(true, true, false, true)

	// Placeholder until Phase 2 wires auth: every /api/v1 route is protected,
	// so unauthenticated callers get the standard 401 envelope.
	a.Mux.HandleFunc("/api/v1/", func(w http.ResponseWriter, r *http.Request) {
		httpx.WriteError(w, r, httpx.NewError(http.StatusUnauthorized, httpx.CodeUnauth, "Authentication required."))
	})

	if err := a.Run(); err != nil {
		a.Log.Error("exit", "error", err)
		os.Exit(1)
	}
}
