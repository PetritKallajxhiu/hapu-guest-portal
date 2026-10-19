import { IDEMPOTENCY_KEY_PATTERN } from '@hapu/guest-contracts';
import { newIdempotencyKey } from './idempotency';

describe('newIdempotencyKey', () => {
  it('matches the API’s key format', () => {
    for (let i = 0; i < 50; i++) expect(newIdempotencyKey()).toMatch(IDEMPOTENCY_KEY_PATTERN);
  });

  it('is new every time', () => {
    const keys = new Set(Array.from({ length: 200 }, () => newIdempotencyKey()));
    expect(keys.size).toBe(200);
  });

  it('uses the cryptographic random source', () => {
    const random = { getRandomValues: vi.fn(<T extends ArrayBufferView>(array: T) => array) };
    expect(newIdempotencyKey(random as unknown as Crypto)).toBe('AAAAAAAAAAAAAAAAAAAAAA');
    expect(random.getRandomValues).toHaveBeenCalledOnce();
  });
});
