import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end guest journey, run against a RUNNING stack: this portal (dev
 * server, Docker image or a deployment) in front of the Hapu API with its
 * database. Nothing is mocked and nothing is started here.
 *
 *   E2E_BASE_URL         portal origin, e.g. http://localhost:4300 (required; without it every test is skipped)
 *   E2E_GUEST_LINK       a guest link of a seeded reservation (full URL, /g/<token> or the token)
 *   E2E_SUBMIT_CHECK_IN  "1" to submit the check-in at the end of the check-in test
 *   E2E_UNLOCK           "1" to press Open on the first available door (use simulated doors)
 *   E2E_CHECK_HEADERS    "1" when E2E_BASE_URL is served by nginx (checks CSP and friends)
 *   E2E_CHANNEL          e.g. "chrome" to drive an installed Google Chrome instead of
 *                        Playwright's own Chromium (pnpm exec playwright install chromium)
 *
 * The API's own end-to-end suite (hapu-host-platform) covers the server side;
 * this journey checks what a guest's phone sees. See docs/testing.md.
 */
const baseURL = process.env['E2E_BASE_URL'];
const channel = process.env['E2E_CHANNEL'];
const ci = !!process.env['CI'];

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  // One guest link, one reservation: the tests share server state, so one at a time.
  fullyParallel: false,
  workers: 1,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    // English interface and a phone in the property's zone, so texts and times are predictable.
    locale: 'en-GB',
    timezoneId: 'Europe/Tirane',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'], ...(channel ? { channel } : {}) } }],
});
