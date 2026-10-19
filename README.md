# Hapu guest portal

The part of Hapu that guests see. A host sends each reservation a secure link
(`https://guest.example/g/<secret>`); the guest opens it on their phone, with no
account and no app, and can:

- see the stay at a glance (dates and times at the property, address, booking reference, what to do next);
- complete **online check-in**: one form per guest, with the fields the property's jurisdiction requires (sent by the API), document photos from the camera, a review with the host's privacy notice and consents;
- open **doors** from the phone (remote unlock or a time-limited PIN), with honest outcomes and help when a door does not open;
- read the **guest guide** (Wi-Fi, house rules, check-out, recommendations) and request **extras**;
- reach the host or the emergency number, read who receives their data, and sign out on a shared phone.

It is mobile first, accessible (WCAG 2.2 AA), small (about 390 kB of initial
JavaScript and CSS before compression, about 105 kB transferred), and
available in English, Albanian, German, French, Italian and Spanish. The
first pilot is in Albania; guests come from everywhere.

The product and UX rules are in [docs/design/guest-experience.md](docs/design/guest-experience.md).
The API and the security model live in [hapu-host-platform](../hapu-host-platform)
(`docs/architecture/overview.md`, section 5).

## Stack

- Angular 22: standalone components, zoneless with signals, typed reactive forms, lazy routes
- Tailwind CSS 4 with the Hapu design tokens, Angular CDK (dialogs, live announcer, clipboard), Lucide icons
- Self-hosted fonts (Geist, Instrument Serif); no third-party requests from a guest's phone
- Typed translation dictionaries per language, loaded lazily (see [docs/translation-guide.md](docs/translation-guide.md))
- Vitest (Angular unit-test builder, jsdom) and Playwright for the end-to-end journey
- nginx in Docker for production: static files, security headers, and a proxy for the guest API only

## Prerequisites

- Node.js 24 (`.nvmrc`: 24.22.0) and pnpm 12 through Corepack (`corepack enable pnpm`)
- For local end-to-end work: [hapu-host-platform](../hapu-host-platform) cloned next to this repository (the API and MongoDB), and Docker if you want the production image

## Setup

```bash
corepack enable pnpm
pnpm install
pnpm dev          # http://localhost:4310, API proxied to http://localhost:3100
```

## Scripts

| Command                                        | What it does                                                                                                                |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                     | Dev server on port 4310; `/api/v1/guest` is proxied to `http://localhost:3100` (`proxy.conf.json`)                          |
| `pnpm build`                                   | Production build into `dist/guest/browser` (budget: 400 kB initial warning)                                                 |
| `pnpm test`                                    | Unit tests (Vitest), then the contracts package's tests                                                                     |
| `pnpm e2e`                                     | Playwright guest journey against a running stack; skipped unless `E2E_BASE_URL` is set ([docs/testing.md](docs/testing.md)) |
| `pnpm typecheck`                               | `tsc` for the app, the unit tests, the e2e suite and the contracts                                                          |
| `pnpm lint`                                    | ESLint (TypeScript, Angular templates and their accessibility rules)                                                        |
| `pnpm format` / `pnpm format:check`            | Prettier                                                                                                                    |
| `pnpm contracts:sync` / `pnpm contracts:check` | Copy / compare the guest API contracts from hapu-host-platform                                                              |

Before pushing, the full check is:

```bash
pnpm format:check && pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm contracts:check
```

CI runs the same steps (`.github/workflows/ci.yml`).

## Contracts

`contracts/` is the package `@hapu/guest-contracts`: the TypeScript types and
constants of the guest API (`/api/v1/guest`). It is **owned by hapu-host-platform**
(`packages/guest-contracts`) and vendored here byte for byte, so this
repository builds on its own. Never edit it here, and Prettier leaves it
alone (`.prettierignore`).

```bash
pnpm contracts:check   # exit 1 when contracts/ differs from ../hapu-host-platform/packages/guest-contracts
pnpm contracts:sync    # copy it over (CONTRACTS_SOURCE=/path/to/guest-contracts to use another checkout)
```

When the platform changes a contract: sync, run `pnpm typecheck`, adapt the
portal, commit both together. The check is skipped (exit 0) when the platform
repository is not next to this one, as on CI.

## Local development with the API

1. Start the platform (from `hapu-host-platform`): MongoDB, then the API on port 3000
   (`pnpm dev` there, or `docker compose --profile app up -d` for everything in Docker).
   The API's `GUEST_PORTAL_URL` defaults to `http://localhost:4310`, so guest links
   it creates point at this dev server.
2. Start the portal: `pnpm dev`. The dev server proxies `/api/v1/guest` to
   `http://localhost:3100` (`proxy.conf.json`), so the guest session cookie and the
   XSRF cookie are first-party on `localhost:4310`, as in production.
3. In the host dashboard, open a reservation, create its guest link, and open
   that link (`http://localhost:4310/g/<secret>`), ideally in your browser's
   device emulation or on a phone on the same network.

Opening `http://localhost:4310/` without a link shows "Open the link from your
host", which is also what a guest sees.

## Docker

The image builds the app and serves it with nginx; the template
[`nginx/default.conf.template`](nginx/default.conf.template) adds the security
headers ([`nginx/security-headers.conf`](nginx/security-headers.conf)) and
proxies `/api/v1/guest/` (and nothing else of the API) to `API_UPSTREAM`.

```bash
docker build -t hapu-guest-portal .
# With the platform running in Docker (it creates the `hapu` network):
docker compose up -d --build        # http://localhost:8091, proxies to http://api:3000
```

## Deployment

Serve the portal on its own origin (for example `guest.hapu.example`) with
`/api/v1/guest` proxied to the API on the same origin, TLS in front, and the
API's `GUEST_PORTAL_URL` set to that origin. Details, environment, the nginx
template and a CDN alternative: [docs/deployment.md](docs/deployment.md).

## Project layout

```
src/app/
  core/       api client and errors, session and link exchange, i18n, formatting, a11y helpers
  shell/      stay frame (top bar, language, bottom tabs, banners), full-page messages
  pages/      open (link exchange), home, check-in, access, guide, services, help, status
  ui/         design-system primitives shared with the host dashboard (buttons, fields, dialogs …)
contracts/    @hapu/guest-contracts (vendored, see above)
e2e/          Playwright guest journey
nginx/        production nginx template and security headers
docs/         design, API integration, security, testing, deployment, translations
```

## Documentation

- [Guest experience design](docs/design/guest-experience.md)
- [API integration](docs/api-integration.md): endpoints, session, cookies and CSRF, errors, idempotent unlock
- [Security](docs/security.md): guest-link handling, headers and CSP, storage, what a leaked link can do
- [Testing](docs/testing.md)
- [Deployment](docs/deployment.md)
- [Translation guide](docs/translation-guide.md)
