# Security

The guest portal holds a stranger's passport data and opens doors, on phones
we do not control, from a link sent by email or chat. This page says how it
handles that. The server side (link issue and hashing, session scope,
verification, rate limits) is specified in hapu-host-platform,
`docs/architecture/overview.md`, section 5; this page covers what the portal
adds and relies on.

## The guest link

A guest link is `https://<portal>/g/<secret>`, where the secret is 32 random
bytes in base64url (43 characters). Whoever holds it can open a session for
that reservation, so the portal treats it like a password:

- **Taken out of the address bar first.** `captureLinkToken()`
  ([link-token.ts](../src/app/core/session/link-token.ts)) runs in `main.ts`
  before Angular, fonts or any other request: it keeps the secret in memory and
  replaces the history entry with `/open`. The page's own requests (scripts,
  styles, API calls) never carry it in a URL.
- **Never stored.** Not in `localStorage`, `sessionStorage`, IndexedDB, cookies,
  logs or a URL. `LinkExchange` keeps it in memory only while a retry may be
  needed (offline, rate limited, server error, cookies refused) and forgets it
  once the exchange succeeds or the link is refused. A reload during that window
  loses it, by design; the guest taps the link again. Switching language in that
  window is deferred instead of reloading, so it does not lose the link.
- **Never sent elsewhere.** `Referrer-Policy: no-referrer` is set both as a
  `<meta>` in `index.html` and as a response header, so neither the `/g/` page
  nor any later page leaks its URL through `Referer`. External links also carry
  `rel="noopener noreferrer"`.
- **Not logged by the portal's server.** nginx has `access_log off` for `/g/`.
  The secret travels to the API only in the `POST /api/v1/guest/sessions` body,
  so API paths in logs never contain it.
- **Checked before use.** A cut-short or edited link (wrong length or
  characters) is reported as invalid without calling the API. Mail apps that glue
  a full stop or bracket to the link are tolerated.

What the portal cannot prevent: the browser's own global history (and history
sync) may keep the `/g/<secret>` URL the guest opened, as may the email or chat
it came from. That is why the server side limits what a link can do.

## What a leaked link can and cannot do

Someone who obtains a guest link (a forwarded email, a shoulder-surfed phone)
**can**, until the link is revoked or expires (check-out plus grace):

- see the stay (property, dates, address, reference) and the host's guide and contacts;
- read and change the check-in data the guests entered, and upload photos, while the check-in is still editable;
- request extras.

They **cannot**:

- reach any other reservation: the session is scoped to one reservation, and no endpoint takes a reservation id;
- see document photos (they can be uploaded, never downloaded, through the guest API);
- open doors outside the access window, before check-in approval (default policy), or at a property that requires verification, without the 6-digit code emailed to the booking address;
- keep access after the host revokes the link (all its sessions end at the next request) or regenerates it;
- learn anything about a reservation from an invalid, expired or revoked link (distinct codes, no data).

## Verification step-up

When a property requires it, doors stay closed in the portal until the guest
confirms a 6-digit code sent to the booking's email address (shown masked,
`j•••@example.com`). The API stores the code as an HMAC, accepts it for 10
minutes and 5 attempts, and binds the confirmation to that browser session. The
portal shows a resend countdown (`resendAvailableAt`) and translated errors,
and never stores the code.

The same code opens the guide's private sections (where hosts keep arrival
details and Wi-Fi), so the Access page offers it even at a stay without doors,
and the guide links there while it withholds them for this reason
(`hiddenReason: 'verification'`).

## Session and CSRF

- The session is an `HttpOnly`, `Secure`, `SameSite=Strict` cookie path-scoped to
  `/api/v1/guest`; scripts (including an injected one) cannot read it.
- State-changing requests carry the double-submit XSRF token (`XSRF-TOKEN` cookie
  echoed in `X-XSRF-TOKEN`), on top of `SameSite=Strict`. See
  [api-integration.md](api-integration.md) for the first-request retry.
- The portal is served from its own origin and proxies only `/api/v1/guest/`:
  host endpoints (`/api/v1/orgs/...`, `/api/v1/auth/...`) answer 404 there.
- "Sign out on this device" (Help) ends the session for shared phones.

## Nothing personal in browser storage

The **only** value the portal stores in the browser is the interface language
(`localStorage["hapu-guest:language"]`, see
[languages.ts](../src/app/core/i18n/languages.ts)). Everything else lives in
memory:

- the stay, the check-in (every guest's identity data) and the access state are
  JavaScript objects that disappear with the tab, and are cleared as soon as the
  session ends (signed out, expired, revoked);
- document photos are re-encoded in memory (which also drops EXIF and GPS
  metadata), previewed through object URLs that are revoked, and uploaded;
- the link secret, verification codes and PINs are never written anywhere.

Unit tests assert that the link exchange writes nothing to storage, and the
end-to-end journey checks web storage and cookies after opening a stay.

## Content Security Policy and headers

Served by nginx ([nginx/security-headers.conf](../nginx/security-headers.conf)),
on every response:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'nonce-<per response>';
  img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self';
  worker-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'self';
  form-action 'self'; object-src 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy: camera=(self), microphone=(), geolocation=(), payment=(), usb=()
Strict-Transport-Security: max-age=31536000
```

- **Scripts**: only the build's own files. The build has no inline script and
  the app uses no `eval`, `new Function` or string timers.
- **Styles**: Angular adds component styles at run time. They carry a nonce:
  `index.html` has `<app-root ngCspNonce="__CSP_NONCE__">`, and nginx replaces
  the placeholder with `$request_id` (128 random bits) in each HTML response
  and puts the same value in the header. `index.html` is served `no-store` so a
  cached page never meets a newer nonce. Icons are rendered in ng-icons' CSP
  mode (no `style` attributes). No `'unsafe-inline'`.
- **Images**: same origin, `data:` (the select chevron) and `blob:` (photo
  previews). Map and website links open only when tapped; the portal itself
  makes no third-party requests (fonts are self-hosted).
- **nginx pitfall**: an `add_header` in a `location` drops every server-level
  `add_header`, so each location includes the full header file.

## Rendering untrusted text

Host-written texts (guide, door instructions, messages, service descriptions)
and guest-entered data are rendered with interpolation as plain text, with
line breaks kept by CSS. The portal has no `innerHTML`, `bypassSecurityTrust*`
or `[innerHTML]` bindings. Links built from host data go through
[links.ts](../src/app/core/links.ts): only `http(s)` URLs, `tel:` with digits,
`mailto:` without parameters, and map links from numeric coordinates; anything
else is shown as text.

## Errors

Guests see translated messages chosen by the API's error `code`. The API's
`title`, `detail`, field messages and request ids (English developer text that
may name internals) are never displayed. Unexpected client errors go to the
console only.

## Reporting

Security issues: contact the Hapu maintainers privately (see hapu-host-platform)
rather than opening a public issue.
