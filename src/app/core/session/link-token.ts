import { GUEST_LINK_PATH, GUEST_LINK_TOKEN_PATTERN } from '@hapu/guest-contracts';

/** Where the portal continues after taking the secret out of the address bar. */
export const OPEN_PATH = '/open';

let captured: string | null = null;

/**
 * Runs before Angular starts (main.ts): when the page was opened from a guest
 * link `/g/<token>`, keeps the token in memory and immediately replaces the
 * history entry with `/open`, so the secret leaves the address bar and the
 * history before any script, image or font is requested. The token is never
 * written to storage, cookies or logs; the API exchanges it for an httpOnly
 * session cookie.
 */
export function captureLinkToken(location: Pick<Location, 'pathname'>, history: History): boolean {
  if (!location.pathname.startsWith(GUEST_LINK_PATH)) return false;
  const raw = location.pathname.slice(GUEST_LINK_PATH.length).split('/')[0] ?? '';
  let token = raw;
  try {
    token = decodeURIComponent(raw);
  } catch {
    // A malformed escape stays as typed; the exchange will reject it.
  }
  captured = token;
  history.replaceState(null, '', OPEN_PATH);
  return true;
}

/** Hands the captured token to the exchange exactly once. */
export function takeCapturedLinkToken(): string | null {
  const token = captured;
  captured = null;
  return token;
}

/**
 * The token as the API expects it. Mail and chat apps sometimes glue a
 * trailing full stop or bracket to a link; those characters are never part of
 * a token, so they are dropped. Returns null when what is left cannot be a
 * guest-link token, so a mangled link is reported without calling the API.
 */
export function normaliseLinkToken(token: string): string | null {
  const trimmed = token.trim().replace(/[^A-Za-z0-9_-]+$/, '');
  return GUEST_LINK_TOKEN_PATTERN.test(trimmed) ? trimmed : null;
}
