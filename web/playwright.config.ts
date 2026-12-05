import { defineConfig } from '@playwright/test';

// End-to-end tests run against the real all-in-one binary (in-memory store,
// mock AI provider) serving the production build of the console.
//   npm run e2e            (needs Go and a Chromium; PW_CHANNEL=chrome uses the installed Chrome)
const PORT = Number(process.env.E2E_PORT ?? 18181);

export default defineConfig({
  testDir: './e2e',
  testMatch: '*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}`, channel: process.env.PW_CHANNEL || undefined, trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run build && cd ../backend && go run ./cmd/cybershield',
    url: `http://127.0.0.1:${PORT}/health`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: { CYBERSHIELD_HTTP_ADDR: `127.0.0.1:${PORT}`, WEB_DIR: '../web/dist', LOG_LEVEL: 'warn', AI_PROVIDER: 'mock', SEED_DEMO: 'true', APP_ENV: 'local' },
  },
});
