import {
  HttpClient,
  HttpXsrfTokenExtractor,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IDEMPOTENCY_KEY_HEADER, XSRF_HEADER } from '@hapu/guest-contracts';
import { firstValueFrom } from 'rxjs';
import { guestUrl } from './api';
import { csrfRetryInterceptor } from './csrf-retry';

const CSRF_PROBLEM = {
  type: 'about:blank',
  title: 'Forbidden',
  status: 403,
  code: 'csrf_invalid',
};

function setup(token: () => string | null) {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([csrfRetryInterceptor])),
      provideHttpClientTesting(),
      { provide: HttpXsrfTokenExtractor, useValue: { getToken: vi.fn(token) } },
    ],
  });
  return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
}

describe('csrfRetryInterceptor', () => {
  it('sends a refused first request once more with the token the refusal set', async () => {
    let cookie: string | null = null;
    const { http, backend } = setup(() => cookie);
    const result = firstValueFrom(http.post(guestUrl('/sessions'), { token: 'x' }));

    const first = backend.expectOne(guestUrl('/sessions'));
    expect(first.request.headers.has(XSRF_HEADER)).toBe(false);
    cookie = 'fresh-token';
    first.flush(CSRF_PROBLEM, { status: 403, statusText: 'Forbidden' });

    const second = backend.expectOne(guestUrl('/sessions'));
    expect(second.request.headers.get(XSRF_HEADER)).toBe('fresh-token');
    expect(second.request.body).toEqual({ token: 'x' });
    second.flush({ ok: true });
    await expect(result).resolves.toEqual({ ok: true });
  });

  it('keeps the idempotency key, so a retried unlock is still the same tap', async () => {
    let cookie: string | null = null;
    const { http, backend } = setup(() => cookie);
    const result = firstValueFrom(
      http.post(guestUrl('/access/d1/unlock'), {}, { headers: { [IDEMPOTENCY_KEY_HEADER]: 'k1' } }),
    );
    cookie = 'fresh-token';
    backend
      .expectOne(guestUrl('/access/d1/unlock'))
      .flush(CSRF_PROBLEM, { status: 403, statusText: 'Forbidden' });
    const retry = backend.expectOne(guestUrl('/access/d1/unlock'));
    expect(retry.request.headers.get(IDEMPOTENCY_KEY_HEADER)).toBe('k1');
    retry.flush({});
    await result;
  });

  it('gives up after one retry, and when no cookie can be read (cookies blocked)', async () => {
    let cookie: string | null = 'stale';
    const { http, backend } = setup(() => cookie);
    const twice = firstValueFrom(
      http.post(guestUrl('/preferences'), {}, { headers: { [XSRF_HEADER]: 'stale' } }),
    ).catch((error: unknown) => error);
    cookie = 'fresh';
    backend
      .expectOne(guestUrl('/preferences'))
      .flush(CSRF_PROBLEM, { status: 403, statusText: 'Forbidden' });
    backend
      .expectOne(guestUrl('/preferences'))
      .flush(CSRF_PROBLEM, { status: 403, statusText: 'Forbidden' });
    expect(await twice).toMatchObject({ status: 403 });
    backend.verify();

    cookie = null;
    const blocked = firstValueFrom(http.post(guestUrl('/preferences'), {})).catch(
      (error: unknown) => error,
    );
    backend
      .expectOne(guestUrl('/preferences'))
      .flush(CSRF_PROBLEM, { status: 403, statusText: 'Forbidden' });
    expect(await blocked).toMatchObject({ status: 403 });
    backend.verify();
  });

  it('leaves reads and other refusals alone', async () => {
    const { http, backend } = setup(() => 'token');
    const read = firstValueFrom(http.get(guestUrl('/stay'))).catch((error: unknown) => error);
    backend.expectOne(guestUrl('/stay')).flush(CSRF_PROBLEM, { status: 403, statusText: 'x' });
    expect(await read).toMatchObject({ status: 403 });

    const forbidden = firstValueFrom(http.post(guestUrl('/access/d1/pin'), {})).catch(
      (error: unknown) => error,
    );
    backend
      .expectOne(guestUrl('/access/d1/pin'))
      .flush({ ...CSRF_PROBLEM, code: 'forbidden' }, { status: 403, statusText: 'Forbidden' });
    expect(await forbidden).toMatchObject({ status: 403 });
    backend.verify();
  });
});
