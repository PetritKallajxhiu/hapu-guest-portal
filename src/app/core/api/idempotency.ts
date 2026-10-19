/**
 * A fresh idempotency key: 16 random bytes in base64url (22 characters,
 * matching `IDEMPOTENCY_KEY_PATTERN`). One key per tap on "Open": the API
 * returns the first command for a repeated key, so a key is reused only to
 * resend the very same tap, never for a new attempt.
 */
export function newIdempotencyKey(random: Pick<Crypto, 'getRandomValues'> = crypto): string {
  const bytes = random.getRandomValues(new Uint8Array(16));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
