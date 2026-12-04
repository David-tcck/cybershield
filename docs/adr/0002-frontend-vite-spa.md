# ADR-0002: React + Vite SPA for the web console

**Status:** Accepted · **Date:** 2026-12-04

## Context
The console is an authenticated, data-dense internal tool. SEO and server
rendering have no value; all data comes from the Go API.

## Decision
React 19 + TypeScript + Vite SPA, Tailwind CSS v4 with CSS-variable design tokens (own small component set in shadcn style; shadcn/ui can be added per component later),
TanStack Query for server state, React Router, React Hook Form + Zod, Recharts.
Vitest + Testing Library for unit tests, Playwright for E2E.

## Consequences
- + Simple static build served by any web server (nginx in Docker).
- + No second server runtime to secure.
- − Initial bundle must be kept in check with route-level code splitting.
