import { expect, type Locator, type Page, type Request, test } from '@playwright/test';

/*
 * The guest journey on a phone, against a running stack. Skipped unless
 * E2E_BASE_URL is set (see playwright.config.ts and docs/testing.md).
 * Every value typed here is obviously fictional (Ana Demo, DEMO123).
 */

const BASE_URL = process.env['E2E_BASE_URL'];
const GUEST_LINK = process.env['E2E_GUEST_LINK'];
const SUBMIT_CHECK_IN = process.env['E2E_SUBMIT_CHECK_IN'] === '1';
const UNLOCK = process.env['E2E_UNLOCK'] === '1';
const CHECK_HEADERS = process.env['E2E_CHECK_HEADERS'] === '1';

const LANGUAGE_KEY = 'hapu-guest:language';

test.skip(!BASE_URL, 'Set E2E_BASE_URL to run the guest journey against a running stack.');

/** `/g/<token>` from a full link, a path or a bare token. */
function linkPath(link: string): string {
  if (/^https?:\/\//.test(link)) return new URL(link).pathname;
  return link.startsWith('/g/') ? link : `/g/${link}`;
}

function tokenOf(link: string): string {
  return linkPath(link).slice('/g/'.length);
}

/** Records every request, to prove the link secret never leaves in a URL or a Referer. */
function recordRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on('request', (request) => requests.push(request));
  return requests;
}

function heading(page: Page, name: string | RegExp): Locator {
  return page.getByRole('heading', { level: 1, name });
}

async function webStorage(page: Page) {
  return page.evaluate(() => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
  }));
}

/** Today's date at the property (the browser runs in Europe/Tirane, see the config). */
function today(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Tirane' }).format(new Date());
}

const DEMO_TEXT: Readonly<Record<string, string>> = {
  firstName: 'Ana',
  lastName: 'Demo',
  placeOfBirth: 'Demo Town',
  documentNumber: 'DEMO123',
  residenceCity: 'Demo City',
  residenceAddress: 'Demo Street 1',
  visaNumber: 'DEMO-VISA-1',
  entryPlace: 'Demo Border',
  email: 'ana.demo@example.com',
  phone: '+355 69 000 0001',
};

const DEMO_DATES: Readonly<Record<string, string>> = {
  dateOfBirth: '1990-04-02',
  documentIssueDate: '2020-01-15',
  documentExpiryDate: '2030-01-14',
  visaIssueDate: '2026-01-10',
};

const DEMO_CHOICES: Readonly<Record<string, string>> = {
  sex: 'female',
  documentType: 'passport',
};

/** Fills every empty field the API asked for with fictional values. */
async function fillGuestForm(page: Page): Promise<void> {
  const form = page.locator('form').first();
  for (const field of await form.locator('input[name], select[name]').all()) {
    const name = (await field.getAttribute('name')) ?? '';
    if (!(await field.isEnabled()) || (await field.inputValue())) continue;
    const tag = await field.evaluate((element) => element.tagName);
    if (tag === 'SELECT') {
      const options = await field
        .locator('option')
        .evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value).filter(Boolean));
      const wanted = DEMO_CHOICES[name] ?? (options.includes('DE') ? 'DE' : options[0]);
      if (wanted) await field.selectOption(options.includes(wanted) ? wanted : options[0]!);
    } else if ((await field.getAttribute('type')) === 'date') {
      await field.fill(DEMO_DATES[name] ?? today());
    } else {
      await field.fill(DEMO_TEXT[name] ?? 'Demo');
    }
  }
}

test.describe('without a valid link', () => {
  test('a link that is not valid says so, and its secret leaves the address bar', async ({
    page,
  }) => {
    const fake = `E2EDEMO${'x'.repeat(36)}`;
    const requests = recordRequests(page);
    await page.goto(`/g/${fake}`);

    await expect(heading(page, 'This link is not valid')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/open');
    expect(requests.some((r) => r.url().endsWith('/api/v1/guest/sessions'))).toBe(true);
    // Only the navigation itself carried the secret: no API call, asset or Referer did.
    const leaks = requests
      .slice(1)
      .filter((r) => r.url().includes(fake) || (r.headers()['referer'] ?? '').includes(fake));
    expect(leaks.map((r) => r.url())).toEqual([]);
    await expect(page.getByRole('button')).toHaveCount(0);
  });

  test('a cut-short link is refused without calling the API', async ({ page }) => {
    const requests = recordRequests(page);
    await page.goto('/g/too-short');
    await expect(heading(page, 'This link is not valid')).toBeVisible();
    expect(requests.filter((r) => r.url().includes('/api/v1/guest/sessions'))).toEqual([]);
  });

  test('without a session the portal asks for the host’s link and shows no sections', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(heading(page, 'Open the link from your host')).toBeVisible();
    await expect(page.getByRole('navigation')).toHaveCount(0);
    expect(await webStorage(page)).toEqual({ local: [], session: [] });
  });

  test('the language can be changed before any stay is open, and is the only thing stored', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByLabel('Language').selectOption('sq');
    await expect(heading(page, 'Hapni lidhjen nga mikpritësi')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'sq');
    expect(await webStorage(page)).toEqual({ local: [LANGUAGE_KEY], session: [] });
  });
});

test.describe('served by nginx', () => {
  test.skip(!CHECK_HEADERS, 'Set E2E_CHECK_HEADERS=1 when E2E_BASE_URL is the nginx image.');

  test('pages carry a strict CSP with a fresh style nonce, and no referrer', async ({
    request,
  }) => {
    const first = await request.get('/stay');
    const second = await request.get('/stay');
    const csp = first.headers()['content-security-policy'] ?? '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce).toBeTruthy();
    // HTML attribute names are case-insensitive: the build writes `ngcspnonce`.
    expect((await first.text()).toLowerCase()).toContain(`ngcspnonce="${nonce}"`);
    expect(second.headers()['content-security-policy']).not.toContain(nonce!);
    expect(first.headers()['referrer-policy']).toBe('no-referrer');
    expect(first.headers()['x-content-type-options']).toBe('nosniff');
    expect(first.headers()['cache-control']).toBe('no-store');
  });

  test('only the guest API is reachable through this site', async ({ request }) => {
    expect((await request.get('/api/v1/auth/me')).status()).toBe(404);
    expect((await request.get('/api/v1/guest/session')).status()).toBe(401);
  });
});

test.describe('with a guest link', () => {
  test.skip(!GUEST_LINK, 'Set E2E_GUEST_LINK to a guest link of a seeded reservation.');
  test.describe.configure({ mode: 'serial' });

  const link = GUEST_LINK ?? '';

  async function openStay(page: Page): Promise<void> {
    await page.goto(linkPath(link));
    await page.waitForURL((url) => url.pathname === '/stay');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  }

  async function goTo(page: Page, section: RegExp): Promise<void> {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: section })
      .click();
  }

  test('opens the stay, with the secret gone from the address bar and only a cookie kept', async ({
    page,
    context,
  }) => {
    const requests = recordRequests(page);
    await openStay(page);

    expect(page.url()).not.toContain(tokenOf(link));
    const leaks = requests
      .slice(1)
      .filter(
        (r) =>
          r.url().includes(tokenOf(link)) || (r.headers()['referer'] ?? '').includes(tokenOf(link)),
      );
    expect(leaks.map((r) => r.url())).toEqual([]);

    // Home: a heading, the next step with at most one primary action, the stay card.
    await expect(page.locator('main h1')).toBeFocused();
    await expect(page.locator('app-next-step-card h2')).toBeVisible();
    expect(await page.locator('main [data-variant=primary]').count()).toBeLessThanOrEqual(1);
    await expect(page.getByText('Booking reference')).toBeVisible();

    // Nothing personal in web storage; the session is an httpOnly, SameSite=Strict cookie.
    const storage = await webStorage(page);
    expect(storage.session).toEqual([]);
    expect(storage.local.filter((key) => key !== LANGUAGE_KEY)).toEqual([]);
    const session = (await context.cookies()).find((cookie) => cookie.name === 'hapu_guest');
    expect(session?.httpOnly).toBe(true);
    expect(session?.sameSite).toBe('Strict');
    expect(session?.value).not.toContain(tokenOf(link));
  });

  test('check-in: the main guest’s form takes fictional data and leads on', async ({ page }) => {
    await openStay(page);
    await goTo(page, /^Check-in/);
    await expect(heading(page, 'Check-in')).toBeVisible();

    // Wait for the guest list before deciding whether the check-in can still be edited.
    await expect(page.getByRole('heading', { level: 2, name: 'Guests' })).toBeVisible();
    const guestLinks = page.locator('main a[href*="/stay/check-in/guests/"]');
    test.skip((await guestLinks.count()) === 0, 'This check-in can no longer be edited online.');
    await guestLinks.first().click();
    await expect(heading(page, /^Details for /)).toBeVisible();

    await fillGuestForm(page);
    await page.getByRole('button', { name: 'Save and continue' }).click();
    // On to the next guest, the guest list, the review, or this guest's document photos.
    await expect(page.getByText('Some details need attention')).toHaveCount(0);
    await expect
      .poll(() => new URL(page.url()).pathname)
      .toMatch(/^\/stay\/check-in(\/review|\/guests\/.+)?$/);

    if (!SUBMIT_CHECK_IN) return;
    await page.goto('/stay/check-in/review');
    await expect(heading(page, 'Review and send')).toBeVisible();
    const send = page.getByRole('button', { name: 'Send check-in' });
    await expect(send).toBeVisible(); // the consents arrive with the check-in
    for (const box of await page.locator('input[type=checkbox][aria-required=true]').all()) {
      await box.check();
    }
    await send.click();
    await page.waitForURL((url) => url.pathname === '/stay');
    await expect(page.locator('app-next-step-card h2')).not.toHaveText('Complete check-in');
  });

  test('access: every door states where it stands, and Open answers honestly', async ({ page }) => {
    await openStay(page);
    await goTo(page, /^Access/);
    await expect(heading(page, 'Access')).toBeVisible();

    const doors = page.locator('app-door-card');
    const empty = page.getByRole('heading', { name: 'No doors to open from your phone' });
    // Wait for the doors (or the empty state) before looking at them.
    await expect(doors.first().or(empty)).toBeVisible();
    for (const door of await doors.all()) {
      await expect(door.locator('h2')).not.toBeEmpty();
      await expect(door.locator('app-badge').first()).not.toBeEmpty();
      await expect(door.getByText('Door didn’t open?')).toBeVisible();
    }
    if ((await doors.count()) === 0) await expect(empty).toBeVisible();

    if (!UNLOCK) return;
    const open = page.getByRole('button', { name: /^Open / }).first();
    test.skip((await open.count()) === 0, 'No door can be opened from the phone right now.');
    await open.click();
    const outcome = page.locator('app-door-card [aria-live]').first();
    await expect(outcome).toHaveText(
      /Door unlocked|could not confirm it|did not open|was not opened/,
      { timeout: 60_000 },
    );
  });

  test('guide, extras and help load, with the privacy notice', async ({ page }) => {
    await openStay(page);
    await goTo(page, /^Guide/);
    await expect(heading(page, 'Guide')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);

    await goTo(page, /^Help/);
    await expect(heading(page, 'Help')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Your host', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Your data', exact: true })).toBeVisible();
    await expect(page.getByText('Hapu keeps only your language choice')).toBeVisible();
  });

  test('Albanian interface, with the API asked for Albanian', async ({ page }) => {
    await openStay(page);
    const preferences = page.waitForRequest((r) => r.url().endsWith('/api/v1/guest/preferences'));
    await page.getByLabel('Language').selectOption('sq');
    expect((await preferences).postDataJSON()).toEqual({ language: 'sq' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'sq');
    await expect(page.getByRole('navigation', { name: 'Kryesore' })).toBeVisible();
  });

  test('signing out ends the session on this phone only', async ({ page }) => {
    await openStay(page);
    await goTo(page, /^Help/);
    await page.getByRole('button', { name: 'Sign out on this device' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Sign out' }).click();
    await expect(heading(page, 'You have signed out on this device')).toBeVisible();
    await page.goto('/stay');
    await expect(heading(page, 'Open the link from your host')).toBeVisible();
    // The link itself still works.
    await openStay(page);
  });
});
