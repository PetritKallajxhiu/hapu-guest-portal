/**
 * Contracts of the Hapu guest API.
 *
 * The guest portal talks only to `GUEST_API_BASE_PATH`. A guest session
 * authorises exactly one reservation: no endpoint takes a reservation id, so a
 * guest cannot reach another stay by editing a URL.
 */
export const GUEST_API_BASE_PATH = '/api/v1/guest';

/** httpOnly cookie holding the guest session token (path-scoped to the guest API). */
export const GUEST_SESSION_COOKIE = 'hapu_guest';

/** Double-submit CSRF names, shared with the host API. */
export const XSRF_COOKIE = 'XSRF-TOKEN';
export const XSRF_HEADER = 'X-XSRF-TOKEN';

/** Path prefix of guest links in the portal: `https://guest.example/g/<token>`. */
export const GUEST_LINK_PATH = '/g/';

/** Guest-link secrets are 32 random bytes in base64url (43 characters). */
export const GUEST_LINK_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export * from './common.js';
export * from './check-in.js';
export * from './access.js';
export * from './stay.js';
