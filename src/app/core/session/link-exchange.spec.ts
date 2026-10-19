import { TestBed } from '@angular/core/testing';
import { ApiError } from '../api/api';
import { GuestApi } from '../api/guest-api';
import { provideTestI18n } from '../../../testing/i18n';
import { makeSession } from '../../../testing/fixtures';
import { LinkExchange } from './link-exchange';
import { GuestSessionState } from './session-state';

const TOKEN = 'k'.repeat(43);

function setup(language: 'en' | 'de' | 'sq' = 'en') {
  const api = { createSession: vi.fn() };
  TestBed.configureTestingModule({
    providers: [provideTestI18n(language), { provide: GuestApi, useValue: api }],
  });
  return {
    api,
    exchange: TestBed.inject(LinkExchange),
    session: TestBed.inject(GuestSessionState),
  };
}

describe('LinkExchange', () => {
  it('exchanges the token once, in the API language of the interface', async () => {
    const { api, exchange, session } = setup('de');
    api.createSession.mockResolvedValue(makeSession());
    await Promise.all([exchange.start(TOKEN), exchange.start(TOKEN)]);
    expect(api.createSession).toHaveBeenCalledOnce();
    // German is not a host-content language yet, so the API is asked for English.
    expect(api.createSession).toHaveBeenCalledWith({ token: TOKEN, language: 'en' });
    expect(exchange.state()).toEqual({ status: 'done' });
    expect(session.session()).toEqual(makeSession());
  });

  it('reports a malformed link without calling the API', async () => {
    const { api, exchange } = setup();
    await exchange.start('too-short');
    expect(api.createSession).not.toHaveBeenCalled();
    expect(exchange.state()).toEqual({ status: 'failed', problem: 'link_invalid' });
  });

  it.each([
    ['guest_link_invalid', 'link_invalid'],
    ['guest_link_expired', 'link_expired'],
    ['guest_link_revoked', 'link_revoked'],
    ['validation_failed', 'link_invalid'],
  ] as const)('explains %s as %s and does not offer a retry', async (code, problem) => {
    const { api, exchange } = setup();
    api.createSession.mockRejectedValue(
      new ApiError(code === 'validation_failed' ? 422 : 401, code, 'x'),
    );
    await exchange.start(TOKEN);
    expect(exchange.state()).toEqual({ status: 'failed', problem });
    await exchange.retry();
    expect(api.createSession).toHaveBeenCalledOnce();
  });

  it('offers a retry with the same link when offline, rate limited or on a server error', async () => {
    const { api, exchange } = setup();
    api.createSession
      .mockRejectedValueOnce(new ApiError(0, 'internal_error', 'offline'))
      .mockRejectedValueOnce(new ApiError(429, 'rate_limited', 'slow down'))
      .mockRejectedValueOnce(new ApiError(503, 'internal_error', 'down'))
      .mockResolvedValueOnce(makeSession());
    await exchange.start(TOKEN);
    expect(exchange.state()).toEqual({ status: 'retryable', reason: 'network' });
    await exchange.retry();
    expect(exchange.state()).toEqual({ status: 'retryable', reason: 'rate_limited' });
    await exchange.retry();
    expect(exchange.state()).toEqual({ status: 'retryable', reason: 'server' });
    await exchange.retry();
    expect(exchange.state()).toEqual({ status: 'done' });
    expect(api.createSession).toHaveBeenCalledTimes(4);
    for (const [body] of api.createSession.mock.calls) expect(body.token).toBe(TOKEN);
  });

  it('blames blocked cookies, not the link, when the API keeps refusing the XSRF token', async () => {
    const { api, exchange } = setup();
    api.createSession
      .mockRejectedValueOnce(new ApiError(403, 'csrf_invalid', 'no token'))
      .mockResolvedValueOnce(makeSession());
    await exchange.start(TOKEN);
    expect(exchange.state()).toEqual({ status: 'retryable', reason: 'cookies' });
    expect(exchange.holdsLink()).toBe(true);
    await exchange.retry();
    expect(exchange.state()).toEqual({ status: 'done' });
    expect(exchange.holdsLink()).toBe(false);
  });

  it('forgets the token once the exchange succeeded', async () => {
    const { api, exchange } = setup();
    api.createSession.mockResolvedValue(makeSession());
    await exchange.start(TOKEN);
    await exchange.retry();
    expect(api.createSession).toHaveBeenCalledOnce();
    expect((exchange as unknown as { token: string | null }).token).toBeNull();
  });

  it('keeps nothing in browser storage', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { api, exchange } = setup();
    api.createSession.mockResolvedValue(makeSession());
    await exchange.start(TOKEN);
    expect(setItem).not.toHaveBeenCalled();
    expect(document.cookie).not.toContain(TOKEN);
    setItem.mockRestore();
  });
});
