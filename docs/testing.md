# Testing

Two layers: fast unit and component tests that run everywhere, and an
end-to-end guest journey that runs against a real stack. The server side of
the guest API (link hashing, session scope, verification, unlock commands,
rate limits) is tested by hapu-host-platform's own API end-to-end suite
(`pnpm test:e2e` there); this repository tests what a guest's phone shows and
sends.

## Unit and component tests

```bash
pnpm test
```

Vitest through Angular's unit-test builder (`ng test`), in jsdom, with the
specs next to the code (`src/**/*.spec.ts`). Components are rendered with
`TestBed` and a fake `GuestApi`; HTTP behaviour (interceptors) uses
`HttpTestingController`. Shared fixtures are in
[`src/testing/fixtures.ts`](../src/testing/fixtures.ts), the dictionaries in
[`src/testing/i18n.ts`](../src/testing/i18n.ts) (`provideTestI18n('sq')`
renders a component in Albanian).

What is covered, among others:

- **Link and session**: the secret leaves the URL before anything else runs and is never stored; invalid, expired, revoked and cut-short links; retries when offline, rate limited, or when cookies are refused; session-ended messages from any endpoint; the CSRF first-request retry.
- **Check-in**: forms built from the API's fields, validation, server errors mapped back to the right guest and field, the partial-update body, document photos (camera input, progress, retry, wrong type), the review with consents, read-only states.
- **Access**: every door state has words; Open sends a new idempotency key per tap, ignores taps while in flight, polls pending commands a bounded number of times, never shows an unconfirmed command as success; PIN reveal (focus, spoken digits); verification step-up, also at a stay without doors (for the guide); reloading doors after a refusal.
- **Guide**: host texts as plain text, safe recommendation links, why private sections are withheld (with a neutral text for a reason the build does not know yet, so a newer API never breaks the page).
- **Languages**: every dictionary has exactly the English keys, the same placeholders, its own plural forms, no markup, and is actually translated; Albanian uses ë and ç; the API is never asked for a language it does not support; host-text language notes.
- **Formatting**: dates and times in the property's time zone, money in ISO minor units, and the Albanian fallback formats compared against Node's full ICU output (a guest on Chrome, which has no Albanian locale data, reads the same as one on Safari).
- **Accessibility**: labels, `aria-invalid` and error text, focus on the new heading after navigation and when a message replaces the page, live regions for unlock and save outcomes.

Test data is obviously fictional: guests are "Ana Demo", documents "DEMO123",
hosts "Demo Host", addresses on example.com, phone numbers +355 69 000 000x.
Keep it that way.

## End-to-end journey (Playwright)

[`e2e/guest-journey.spec.ts`](../e2e/guest-journey.spec.ts), configured in
[`playwright.config.ts`](../playwright.config.ts), runs on a phone profile
(Pixel 7, English, Europe/Tirane) against a **running** portal and API. Nothing
is mocked or started by the suite. Without `E2E_BASE_URL` every test is
skipped, so `pnpm e2e` is safe anywhere.

| Variable                | Meaning                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `E2E_BASE_URL`          | Portal origin, e.g. `http://localhost:4310` (dev server) or `http://localhost:8091` (Docker image). Required.                        |
| `E2E_GUEST_LINK`        | A guest link of a seeded reservation (full URL, `/g/<secret>` or the secret). Without it only the link-problem and header tests run. |
| `E2E_SUBMIT_CHECK_IN=1` | Also tick the required consents and send the check-in (changes the reservation's state).                                             |
| `E2E_UNLOCK=1`          | Also press Open on the first door that offers it. Use a property whose doors are development simulators.                             |
| `E2E_CHECK_HEADERS=1`   | Check the CSP, nonce and other headers; only when the base URL is the nginx image.                                                   |
| `E2E_CHANNEL=chrome`    | Drive an installed Google Chrome instead of Playwright's Chromium.                                                                   |

First run: `pnpm exec playwright install chromium` (or use `E2E_CHANNEL=chrome`).

Typical local run, with the platform's API on port 3100 and `pnpm dev` here:

```bash
# Create the reservation's guest link in the host dashboard, then:
E2E_BASE_URL=http://localhost:4310 \
E2E_GUEST_LINK='http://localhost:4310/g/<secret>' \
pnpm e2e
```

Against the Docker image (platform in Docker with `--profile app`, then
`docker compose up -d --build` here):

```bash
E2E_BASE_URL=http://localhost:8091 E2E_CHECK_HEADERS=1 \
E2E_GUEST_LINK='http://localhost:8091/g/<secret>' pnpm e2e
```

(Set the API's `GUEST_PORTAL_URL` to the portal origin you test, so the
dashboard prints links for it.)

The journey checks, on a phone: invalid and cut-short links, the secret
leaving the address bar and never appearing in a later URL or `Referer`, no
navigation before a stay is known, web storage holding only the language, the
`hapu_guest` cookie being `HttpOnly` and `SameSite=Strict`, focus on the page
heading, the check-in form filled with fictional data (and optionally sent),
every door stating its state and offering "Door didn't open?", an honest unlock
outcome, the guide and help pages (including the privacy section), switching to
Albanian with the API asked for `sq`, and signing out without invalidating the
link.

The tests share one reservation and run serially. Re-running is safe: the
check-in test skips its form once the check-in can no longer be edited.

Reports and traces land in `test-results/` and `playwright-report/` (ignored by
git).

## Manual checks before a release

- **Screen reader** (VoiceOver on iOS, TalkBack on Android): open a link, complete a guest, send, open a door; every outcome is announced, focus lands on each new page's heading.
- **Zoom 200 %** and the largest system text size: nothing is cut off, no horizontal scrolling.
- **Reduced motion**: no animations.
- **Albanian on Chrome for Android**: dates, lists, prices and country names are Albanian (Chrome has no Albanian locale data; the portal's fallback covers it).
- **Offline**: switch to airplane mode on any page; the last loaded data stays, retry buttons work when the connection returns.
- **Simulated doors**: the demonstration banner is on every page and on every outcome.
