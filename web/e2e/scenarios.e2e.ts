import { execFileSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

// The five demo scenarios from PRD §15, driven through the real UI and API.

const PORT = Number(process.env.E2E_PORT ?? 18181);
const ACCOUNTS = {
  admin: ['admin@cybershield.local', 'admin-demo-local-1'],
  analyst: ['analyst@cybershield.local', 'analyst-demo-local-1'],
  viewer: ['viewer@cybershield.local', 'viewer-demo-local-1'],
} as const;

function generate(scenario: string) {
  execFileSync('go', ['run', './cmd/generator', '-api', `http://127.0.0.1:${PORT}`, '-scenario', scenario], { cwd: '../backend', stdio: 'pipe' });
}

async function signIn(page: Page, role: keyof typeof ACCOUNTS) {
  await page.goto('/');
  await expect(page).toHaveURL(/\/signin$/); // protected pages redirect (FR-AUTH-003)
  await page.getByLabel('Email').fill(ACCOUNTS[role][0]);
  await page.getByLabel('Password', { exact: true }).fill(ACCOUNTS[role][1]);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
}

async function openAlert(page: Page, title: RegExp) {
  await page.goto('/alerts');
  await page.getByRole('link', { name: title }).first().click();
  await expect(page.getByRole('heading', { name: 'Why this alert fired' })).toBeVisible();
}

test.describe.configure({ mode: 'serial' });

test('rejects wrong credentials with a generic message', async ({ page }) => {
  await page.goto('/signin');
  await page.getByLabel('Email').fill('admin@cybershield.local');
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');
});

test('scenario 1: brute-force login → alert → assign → incident → AI summary → audit', async ({ page }) => {
  generate('brute-force');
  await signIn(page, 'analyst');

  await page.goto('/events?src_ip=203.0.113.10&range=1h');
  await expect(page.getByRole('table', { name: 'Security events' }).getByRole('row')).toHaveCount(16); // header + 15 events
  await page.getByRole('table', { name: 'Security events' }).getByRole('row').nth(1).click();
  await expect(page.getByLabel('Raw payload')).toContainText('Failed password');
  await page.getByRole('button', { name: 'Close' }).click();

  await openAlert(page, /Brute-force Login \(src_ip 203\.0\.113\.10\)/);
  await expect(page.getByText(/at least 10 events of type auth\.login\.failure/).first()).toBeVisible();
  await expect(page.getByRole('table', { name: /Evidence events/ }).getByRole('row')).toHaveCount(16);

  await page.getByLabel('Assignee').selectOption({ label: 'Demo Analyst' });
  await expect(page.getByText('Assignment saved')).toBeVisible();
  await page.getByRole('button', { name: 'Start investigating' }).click();
  await expect(page.getByText('In progress').first()).toBeVisible();

  await page.getByRole('button', { name: 'Summarize' }).click();
  const answer = page.getByRole('article', { name: 'AI answer' });
  await expect(answer.getByText('AI-generated; verify before acting.')).toBeVisible();
  await expect(answer.getByText('Possible interpretation (hypotheses)')).toBeVisible();
  await expect(answer.getByRole('link', { name: /^alert:/ })).toBeVisible();
  await answer.getByRole('button', { name: 'Use as note' }).click();
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.getByText('Note added')).toBeVisible();

  await page.getByRole('button', { name: 'Create incident' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Create incident' }).click();
  await expect(page).toHaveURL(/\/incidents\/[0-9a-f-]{36}$/);
  await expect(page.getByRole('heading', { name: 'Linked alerts (1)' })).toBeVisible();
  await expect(page.getByText('Alert linked to incident').first()).toBeVisible();

  // the analyst cannot open admin screens, even by URL
  await page.goto('/audit');
  await expect(page.getByText("You don't have access to this page")).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();

  await signIn(page, 'admin');
  await page.goto('/audit');
  const audit = page.getByRole('table', { name: 'Audit log' });
  for (const action of ['alert.assigned', 'alert.updated', 'alert.note_added', 'incident.created', 'ai.request']) await expect(audit.getByText(action, { exact: true }).first()).toBeVisible();
});

test('scenario 2: port scan alert shows source, distinct port count, window and evidence', async ({ page }) => {
  generate('port-scan');
  await signIn(page, 'analyst');
  await openAlert(page, /Port Scan \(src_ip 198\.51\.100\.23\)/);
  await expect(page.getByText(/at least 20 different destination port values/).first()).toBeVisible();
  const why = page.locator('section', { has: page.getByRole('heading', { name: 'Why this alert fired' }) });
  await expect(why.getByText('198.51.100.23')).toBeVisible();
  await expect(why.getByText('Window seconds')).toBeVisible();
  await expect(page.getByRole('table', { name: /Evidence events/ }).getByRole('row').nth(1)).toContainText('10.0.9.30:');
});

test('scenario 3: traffic spike fires the threshold rule and shows on the dashboard', async ({ page }) => {
  generate('traffic-spike');
  await signIn(page, 'analyst');
  await expect(page.getByRole('list', { name: 'Top source IPs' }).getByText('192.0.2.50')).toBeVisible();
  await page.getByRole('list', { name: 'Top source IPs' }).getByText('192.0.2.50').click();
  await expect(page).toHaveURL(/\/events\?.*src_ip=192\.0\.2\.50/); // widget click applies the filter
  await openAlert(page, /Traffic Spike \(src_ip 192\.0\.2\.50\)/);
  await expect(page.getByText(/at least 200 events of type net\.connection/).first()).toBeVisible();
});

test('scenario 4: false-positive review is audited and leaves the rule unchanged', async ({ page }) => {
  generate('false-positive');
  await signIn(page, 'analyst');
  await openAlert(page, /Brute-force Login \(src_ip 10\.20\.30\.40\)/);
  await page.getByRole('button', { name: 'Mark false positive' }).click();
  await expect(page.getByRole('dialog')).toContainText('The detection rule is not changed');
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('False positive').first()).toBeVisible();
  await expect(page.getByText(/alert\.updated/).first()).toBeVisible(); // history on the alert
  await page.goto('/rules');
  await expect(page.getByRole('row', { name: /Brute-force Login/ })).toContainText('v1');
});

test('scenario 5: AI incident report labels hypotheses and takes no action', async ({ page }) => {
  await signIn(page, 'analyst');
  await page.goto('/incidents');
  await page.getByRole('link', { name: /Brute-force Login/ }).first().click();
  await page.getByRole('button', { name: 'Draft report' }).click();
  const report = page.getByLabel('Report draft (Markdown)');
  await expect(report).toContainText('## Timeline (UTC)');
  await expect(report).toContainText('Impact hypothesis (unconfirmed)');
  await expect(report).toContainText('Evidence references');
  await expect(report).toContainText('No automated response action was taken');
});

test('viewer is read-only', async ({ page }) => {
  await signIn(page, 'viewer');
  await expect(page.getByRole('navigation', { name: 'Main' })).not.toContainText('Data Sources');
  await expect(page.getByRole('navigation', { name: 'Main' })).not.toContainText('AI Copilot');
  await openAlert(page, /Port Scan/);
  await expect(page.getByRole('button', { name: /Mark|Start investigating|Create incident|Summarize/ })).toHaveCount(0);
});

test('admin creates a data source: token shown once, then only a prefix', async ({ page }) => {
  await signIn(page, 'admin');
  await page.goto('/data-sources');
  await page.getByRole('button', { name: 'New data source' }).click();
  await page.getByLabel('Name').fill('edge-firewall');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  const token = (await page.getByLabel('Ingestion token', { exact: true }).textContent()) ?? '';
  expect(token).toMatch(/^csk_[0-9a-f]{48}$/);
  await expect(page.getByLabel('Example curl request')).toContainText('/api/v1/ingest/events');
  await page.getByRole('button', { name: 'I have stored the token' }).click();
  await expect(page.getByRole('row', { name: /edge-firewall/ })).toContainText(`${token.slice(0, 12)}…`);
  await expect(page.locator('body')).not.toContainText(token);
});
