import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { guestUrl } from '../api/api';
import { sessionInterceptor } from './session-interceptor';
import { GuestSessionState } from './session-state';

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([sessionInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  return {
    http: TestBed.inject(HttpClient),
    backend: TestBed.inject(HttpTestingController),
    state: TestBed.inject(GuestSessionState),
  };
}

function problem(status: number, code: string) {
  return { type: 'about:blank', title: code, status, code };
}

describe('sessionInterceptor', () => {
  it('turns an expired session on any endpoint into the session-ended page', async () => {
    const { http, backend, state } = setup();
    const request = firstValueFrom(http.get(guestUrl('/access'))).catch(() => null);
    backend
      .expectOne(guestUrl('/access'))
      .flush(problem(401, 'guest_session_expired'), { status: 401, statusText: 'Unauthorized' });
    await request;
    expect(state.problem()).toBe('session_ended');
  });

  it('keeps the first reason when more requests fail', async () => {
    const { http, backend, state } = setup();
    const a = firstValueFrom(http.get(guestUrl('/stay'))).catch(() => null);
    const b = firstValueFrom(http.get(guestUrl('/session'))).catch(() => null);
    backend
      .expectOne(guestUrl('/stay'))
      .flush(problem(401, 'guest_link_revoked'), { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne(guestUrl('/session'))
      .flush(problem(401, 'unauthenticated'), { status: 401, statusText: 'Unauthorized' });
    await Promise.all([a, b]);
    expect(state.problem()).toBe('link_revoked');
  });

  it('leaves door and verification errors to their page', async () => {
    const { http, backend, state } = setup();
    const request = firstValueFrom(http.post(guestUrl('/access/d1/unlock'), {})).catch(() => null);
    backend
      .expectOne(guestUrl('/access/d1/unlock'))
      .flush(problem(403, 'verification_required'), { status: 403, statusText: 'Forbidden' });
    await request;
    expect(state.problem()).toBeNull();
  });

  it('lets the link exchange report its own errors', async () => {
    const { http, backend, state } = setup();
    const request = firstValueFrom(http.post(guestUrl('/sessions'), {})).catch(() => null);
    backend
      .expectOne(guestUrl('/sessions'))
      .flush(problem(401, 'guest_link_expired'), { status: 401, statusText: 'Unauthorized' });
    await request;
    expect(state.problem()).toBeNull();
  });
});
