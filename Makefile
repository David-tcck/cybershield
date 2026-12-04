COMPOSE := docker compose -f deployments/compose/docker-compose.yml --env-file .env
SERVICES := api ingestion event-processor detection-worker

.PHONY: help env up down logs ps deps-up \
        be-build be-test be-lint be-run-% \
        web-install web-dev web-build web-test web-lint \
        test lint ci load-test

help: ## Show targets
	@grep -E '^[a-zA-Z_%-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-16s\033[0m %s\n",$$1,$$2}'

env: ## Create .env from .env.example if missing
	@test -f .env || (cp .env.example .env && echo "created .env — edit the placeholder passwords")

# ---------- docker ----------
up: env ## Build and start the whole stack
	$(COMPOSE) up --build -d
	@echo "web:        http://localhost:8088"
	@echo "api:        http://localhost:8080/health"
	@echo "ingestion:  http://localhost:8081/health"
	@echo "grafana:    http://localhost:3000"

deps-up: env ## Start only data stores (for running Go services on the host)
	$(COMPOSE) up -d postgres redis kafka kafka-init opensearch

down: ## Stop the stack (keeps volumes)
	$(COMPOSE) down

logs: ## Tail logs
	$(COMPOSE) logs -f --tail=100

ps: ## Show containers
	$(COMPOSE) ps

# ---------- backend ----------
be-build: ## Build all Go binaries into backend/bin
	cd backend && for s in $(SERVICES); do go build -o bin/$$s ./cmd/$$s || exit 1; done

be-test: ## Go unit tests with race detector
	cd backend && go test -race -count=1 ./...

be-lint: ## gofmt + go vet
	cd backend && test -z "$$(gofmt -l .)" || (gofmt -l . && exit 1)
	cd backend && go vet ./...

be-run-%: ## Run one service on the host, e.g. make be-run-api
	cd backend && go run ./cmd/$*

# ---------- web ----------
web-install: ## npm ci
	cd web && npm ci

web-dev: ## Vite dev server (proxies /api to localhost:8080)
	cd web && npm run dev

web-build: ## Typecheck + production build
	cd web && npm run build

web-test: ## Vitest
	cd web && npm test

web-lint: ## ESLint + tsc
	cd web && npm run lint && npm run typecheck

# ---------- aggregate ----------
lint: be-lint web-lint ## All linters
test: be-test web-test ## All unit tests
ci: lint test web-build be-build ## What CI runs

load-test: ## k6 ingestion load test (needs k6 and a source token: CS_TOKEN=...)
	k6 run scripts/load-test/ingest.js
