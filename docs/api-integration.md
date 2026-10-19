# API integration

The portal talks to one API surface: the **guest API** of hapu-host-platform,
under `/api/v1/guest`, on the portal's own origin (nginx or the dev server
proxies it). Its types and constants are the vendored package
`@hapu/guest-contracts` (`contracts/`, see the README); every call goes
through [`GuestApi`](../src/app/core/api/guest-api.ts).

A guest session authorises exactly one reservation. No endpoint takes a
reservation id: the session decides which stay is visible, and every
sub-resource id (guest, document, door, command, service) is checked by the
API to belong to it.

## Endpoints

All paths are relative to `/api/v1/guest`. Every response body is JSON; every
failure is RFC 9457 problem details (`application/problem+json`, see Errors).

| Method | Path                                              | Body                                 | Answer                                       | Used by                                                   |
| ------ | ------------------------------------------------- | ------------------------------------ | -------------------------------------------- | --------------------------------------------------------- |
| POST   | `/sessions`                                       | `{ token, language? }`               | `GuestSession`, sets the `hapu_guest` cookie | link exchange (`/open`)                                   |
| GET    | `/session`                                        |                                      | `GuestSession`                               | stay frame, on every load (also aligns the language)      |
| DELETE | `/session`                                        |                                      | 204, clears the cookie                       | Help → Sign out on this device                            |
| PATCH  | `/preferences`                                    | `{ language }`                       | `GuestSession`                               | language switcher                                         |
| GET    | `/stay`                                           |                                      | `GuestStay`                                  | stay frame, Home, Help                                    |
| GET    | `/check-in`                                       |                                      | `GuestCheckIn`                               | check-in pages, Home (host message), Help (privacy texts) |
| POST   | `/check-in/guests`                                | `{ category }`                       | `GuestCheckIn`                               | add a guest                                               |
| PUT    | `/check-in/guests/:guestId`                       | `{ data, category? }`                | `GuestCheckIn`                               | "Save and continue"                                       |
| DELETE | `/check-in/guests/:guestId`                       |                                      | `GuestCheckIn`                               | remove a guest                                            |
| POST   | `/check-in/guests/:guestId/documents`             | multipart: `side`, `file`            | `GuestCheckIn`                               | document photo upload                                     |
| DELETE | `/check-in/guests/:guestId/documents/:documentId` |                                      | `GuestCheckIn`                               | remove or replace a photo                                 |
| POST   | `/check-in/submit`                                | `{ acceptedConsents, arrivalTime? }` | `GuestCheckIn`                               | "Send check-in"                                           |
| GET    | `/concierge`                                      |                                      | `GuestConcierge`                             | Guide                                                     |
| GET    | `/access`                                         |                                      | `GuestAccess`                                | Access                                                    |
| POST   | `/access/verification`                            | `{}`                                 | `{ destination, resendAvailableAt }`         | "Email me a code"                                         |
| POST   | `/access/verification/confirm`                    | `{ code }`                           | `GuestAccess`                                | code confirmation                                         |
| POST   | `/access/:accessPointId/unlock`                   | `{}` + `Idempotency-Key` header      | `GuestUnlockResult`                          | "Open"                                                    |
| GET    | `/access/commands/:commandId`                     |                                      | `GuestUnlockResult`                          | polling a pending unlock                                  |
| POST   | `/access/:accessPointId/pin`                      | `{}`                                 | `GuestPinReveal`                             | "Show code" (audited)                                     |
| GET    | `/services`                                       |                                      | `GuestService[]`                             | Extras                                                    |
| POST   | `/services/:serviceId/requests`                   | `{ quantity, date?, note? }`         | `GuestService[]`                             | "Send request"                                            |

Every mutation answers with the whole updated resource (the check-in, the
services list, the access state), which replaces the portal's copy: the
screens always show what the API stored.

Client timeouts ([guest-api.ts](../src/app/core/api/guest-api.ts)): reads 20 s,
writes 30 s, unlock 45 s (the API waits for the lock's confirmation itself),
uploads 180 s. A timed-out request fails like an offline one (status 0), and
the page offers a retry.

## Session, cookies and CSRF

1. **Link exchange.** `main.ts` takes the secret out of `/g/<secret>` before
   Angular starts and replaces the history entry with `/open` (see
   [security.md](security.md)). `/open` checks the token's shape
   (`GUEST_LINK_TOKEN_PATTERN`; a cut-short link is refused without a request),
   then sends `POST /sessions { token, language }`.
2. **Cookie.** The API answers with `hapu_guest`: a random session token,
   `HttpOnly`, `Secure`, `SameSite=Strict`, path-scoped to `/api/v1/guest`. The
   portal cannot read it and never sees the link secret again.
3. **CSRF.** Double submit, as in the host API: the API keeps an `XSRF-TOKEN`
   cookie (readable, `Path=/`), Angular echoes it as `X-XSRF-TOKEN` on every
   POST, PUT, PATCH and DELETE. A request without a valid token gets
   `403 csrf_invalid` **and a fresh cookie in the same answer**. On a new phone
   the very first request is the link exchange, made before any cookie exists,
   so [`csrfRetryInterceptor`](../src/app/core/api/csrf-retry.ts) sends a refused
   mutation once more with the new token (same body and headers, including an
   unlock's idempotency key). If it is refused again, the browser keeps no
   cookies for the site: the link page says so ("allow cookies") instead of
   calling the link invalid.
4. **Every load.** The stay frame calls `GET /session` and `GET /stay` in
   parallel. A `401` on any endpoint other than `/sessions` becomes one
   full-page message ([session-interceptor.ts](../src/app/core/session/session-interceptor.ts)):

   | Code                    | Message                                                                                              |
   | ----------------------- | ---------------------------------------------------------------------------------------------------- |
   | `guest_session_expired` | "Your session has ended. Open the link from your host again."                                        |
   | `guest_link_revoked`    | "This link is no longer active. Your host may have sent you a new one."                              |
   | `guest_link_expired`    | "This stay has ended."                                                                               |
   | `guest_link_invalid`    | "This link is not valid."                                                                            |
   | `unauthenticated`       | "Open the link from your host" (or "Your browser blocked cookies" right after a successful exchange) |

   The first reason wins; personal data held in memory (stay, check-in) is
   dropped at once.

5. **Sign out.** `DELETE /session` ends this browser's session only; the link
   still works.

## Languages

The interface offers `en`, `sq`, `de`, `fr`, `it`, `es`. The API's
`LanguageCode` (the languages hosts write content in) is only `en` and `sq`.
The portal **never sends another value**: `toApiLanguage()`
([languages.ts](../src/app/core/i18n/languages.ts)) maps the interface language
to itself when the API supports it, else to `en`, for `POST /sessions`,
`PATCH /preferences` and the language check on every load. When the API gains
a language in `LANGUAGES`, the portal starts sending it with no code change.

The API resolves host texts to the session language with a fallback to the
property's default (`GuestSession.availableLanguages` lists what the host
filled). The portal marks host texts with their real language (`lang`
attribute) and, when it differs from the interface, says so: "Your host wrote
this in English."

## Errors

Every failure is `ProblemDetails` with a stable `code` (`ERROR_CODES` in the
contracts). The portal shows a translated message chosen by `code`
([error-text.ts](../src/app/core/api/error-text.ts)), never `title` or
`detail` (English developer text that may name internals). Without a problem
body (a gateway error page), the status decides: `0` network, `401`
`unauthenticated`, `429` `rate_limited`, else a server error.

- **`422 validation_failed`** carries `errors: [{ field, message }]`. Saving a
  guest uses the guest's own paths (`firstName`, or `data.firstName`);
  submitting the check-in uses `guests.<guestId>.<field>`, which the review page
  maps back to that guest's form. Messages are replaced by translated ones.
- **Check-in**: `check_in_closed`, `check_in_incomplete` (the portal reloads the
  check-in), `consent_required` (the consent boxes are marked), `document_rejected`.
  A guest whose identity the host rejected cannot be sent again until that
  guest's details or photos are edited (`guests.<guestId>.identity`; any edit
  counts); that guest's form says the details must change.
- **Access**: `verification_required`, `verification_invalid` (shown on the code
  field), `access_not_yet_active`, `access_expired`, `access_revoked`,
  `check_in_required`, `approval_required`, `device_offline`, `device_busy`,
  `unlock_rate_limited`, `capability_not_supported`, `integration_disabled`,
  `simulator_only`. When one of these refuses an unlock in a way that means the
  door changed (offline lock, ended access, a new step-up), the Access page
  reloads the doors.
- **Generic**: `rate_limited`, `not_found`, `conflict`, `forbidden`,
  `payload_too_large`, `unsupported_media_type`, `internal_error`.

## Opening a door (idempotent unlock)

[`DoorUnlock`](../src/app/pages/access/door-unlock.ts) drives one door's Open button:

1. Each tap creates a **new** idempotency key (16 random bytes, base64url,
   matching `IDEMPOTENCY_KEY_PATTERN`) and sends
   `POST /access/:id/unlock` with `Idempotency-Key: <key>`. A key is reused only
   to resend the very same tap (the CSRF retry); the API answers a repeated key
   with the first command.
2. While a command is in flight the button shows progress and ignores taps.
3. The answer's `outcome`:
   - `succeeded`: "Door unlocked. Push the door now." Shown only when the lock (or its cloud) confirmed it.
   - `pending`: the portal polls `GET /access/commands/:commandId` after 1, 1.5, 2, 3, 3, 4 and 5 s (about 20 s), then gives up waiting.
   - `unknown` (or still pending): "We sent the command but could not confirm it. Try the door…". Never shown as success.
   - `failed`: "The door did not open", with the API's localised `message`.
4. A request that never got an answer (offline, timeout, `5xx`, provider error)
   is shown as **unknown**, not as failed: the command may have reached the lock.
   A refusal the API decided before contacting the lock (`device_offline`,
   `unlock_rate_limited`, `access_*`, …) is shown as "The door was not opened"
   with the reason.
5. `retryAfter` starts a visible countdown before the next attempt. Hapu never
   repeats a physical action on its own.
6. `simulated: true` adds "Demonstration: no real door was opened", and a banner
   on every page says the doors are simulated.

## Uploads

Document photos are re-encoded in the browser before upload
([document-image.ts](../src/app/pages/check-in/document-image.ts)): JPEG at most
2560 px on the long edge, which keeps phone photos far under the 10 MB limit
and drops the camera's metadata (including GPS). Accepted types and size come
from the contracts (`DOCUMENT_UPLOAD_CONTENT_TYPES`, `DOCUMENT_UPLOAD_MAX_BYTES`).
The upload is `multipart/form-data` with `side` (`front`, `back`, `photo_page`)
and `file`; the portal uses Angular's XHR backend because fetch cannot report
upload progress. A replaced photo is deleted only after its successor is stored.

## Saving a guest

`PUT /check-in/guests/:guestId` follows the contract's partial-update rules
(`UpdateGuestRequest`): keys present in `data` are set, `''` clears a field,
absent keys keep their stored value, and fields no longer collected are
dropped by the API. The portal sends every field of the form it showed
(trimmed, `''` for an emptied one) and nothing else
([guest-fields.ts](../src/app/pages/check-in/guest-fields.ts)). Which fields
exist, and which are required, comes from `GuestPerson.fields`: the
jurisdiction's rules live in the API, never in the portal.

## What the portal relies on

The platform's guest API is implemented against these contracts; the portal
assumes, beyond the types:

- The XSRF cookie is `XSRF-TOKEN`, readable by scripts, `Path=/`, and is (re)issued on every response that finds it missing, including the `403 csrf_invalid` answer.
- `hapu_guest` is `HttpOnly`, `Secure`, `SameSite=Strict`, path `/api/v1/guest`; the link secret is accepted only in the `POST /sessions` body.
- Session problems answer `401` with the codes in the table above, on any endpoint; `POST /sessions` answers `guest_link_invalid`, `guest_link_expired` or `guest_link_revoked` without revealing anything about the reservation.
- `POST /sessions` and `PATCH /preferences` accept only `LanguageCode` values; `GuestSession.language` is the language host texts are resolved to.
- Every mutation answers with the full updated resource listed above.
- `422` field paths: the guest's own field names for `PUT /check-in/guests/:id`, `guests.<guestId>.<field>` for `POST /check-in/submit`.
- Unlock: a repeated `Idempotency-Key` returns the original command; `pending` commands can be polled; `unknown` means no confirmation; refusals before contacting the lock use the access error codes; `retryAfter` is the earliest next attempt.
- `GuestAccessPoint.state`, `GuestStay.access.state` and `steps` are computed by the API; the portal never infers door availability from dates.
- `GuestConcierge.hiddenReason` may carry a value this build does not know (an API released ahead of the portal): the guide then says neutrally that the sections are not shown. Other enums are not tolerated yet, so a new value there needs the portal released first.
- Host texts (`instructions`, `troubleshooting`, guide sections, service texts) are plain text; the portal renders them as text with line breaks, never as HTML.
- `coverImageUrl`, when set, is same-origin (the CSP allows images from this origin only).
