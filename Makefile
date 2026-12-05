COMPOSE := docker compose -f deployments/compose/docker-compose.yml --env-file .env
INFRA   := docker compose -f deployments/compose/docker-compose.infra.yml --env-file .env
API     ?= http://localhost:8080

.PHONY: help env run demo-data be-build be-test be-lint web-install web-dev web-build web-test web-lint \
        e2e test lint ci loadgen load-test up down logs infra-up infra-down

help: ## Show targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-14s\033[0m %s\n",$$1,$$2}'

env: ## Create .env from .env.example if missing
	@test -f .env || (cp .env.example .env && echo "created .env")

# ---------- run without Docker ----------
run: web-build ## Build the console and start everything on http://localhost:8080 (in-memory; no Docker)
	cd backend && WEB_DIR=../web/dist go run ./cmd/cybershield

demo-data: ## Send the synthetic scenarios (SCENARIO=brute-force|port-scan|traffic-spike|access-denied|false-positive|benign|all)
	cd backend && go run ./cmd/generator -api $(API) -scenario $(or $(SCENARIO),all)

# ---------- backend ----------
be-build: ## Build all Go binaries into backend/bin
	cd backend && go build -o bin/ ./cmd/...

be-test: ## Go tests with the race detector
	cd backend && go test -race -count=1 ./...

be-lint: ## gofmt + go vet
	cd backend && test -z "$$(gofmt -l .)" || (cd backend && gofmt -l . && exit 1)
	cd backend && go vet ./...

# ---------- web ----------
web/node_modules: web/package-lock.json
	cd web && npm ci
	@touch web/node_modules

web-install: web/node_modules ## npm ci

web-dev: web/node_modules ## Vite dev server on :5173 (proxies /api to :8080; start the backend with `make run`)
	cd web && npm run dev

web-build: web/node_modules ## Typecheck + production build
	cd web && npm run build

web-test: web/node_modules ## Vitest
	cd web && npm test

web-lint: web/node_modules ## ESLint + tsc
	cd web && npm run lint && npm run typecheck

e2e: web/node_modules ## Playwright against the real binary (first time: cd web && npx playwright install chromium, or PW_CHANNEL=chrome)
	cd web && npm run e2e

# ---------- aggregate ----------
lint: be-lint web-lint ## All linters
test: be-test web-test ## All unit/integration tests
ci: lint test web-build be-build ## What CI runs (E2E is a separate job)

loadgen: ## Go load generator: make loadgen TOKEN=csk_... EPS=1000 BATCH=100 DURATION=30s
	cd backend && go run ./cmd/loadgen -api $(API) -token $(TOKEN) -eps $(or $(EPS),1000) -batch $(or $(BATCH),100) -duration $(or $(DURATION),30s)

load-test: ## k6 alternative: CS_TOKEN=csk_... make load-test
	CS_INGEST_URL=$(API) k6 run scripts/load-test/ingest.js

# ---------- docker (not yet verified — see docs/test-report.md) ----------
up: env ## All-in-one container + Prometheus + Grafana
	$(COMPOSE) up --build -d

down: ## Stop containers
	$(COMPOSE) down

logs: ## Tail container logs
	$(COMPOSE) logs -f --tail=100

infra-up: env ## Data stores for future adapters (PostgreSQL, Redis, Kafka, OpenSearch)
	$(INFRA) up -d

infra-down:
	$(INFRA) down
