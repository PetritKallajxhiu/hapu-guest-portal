import {
  HttpErrorResponse,
  type HttpInterceptorFn,
  HttpXsrfTokenExtractor,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { XSRF_HEADER } from '@hapu/guest-contracts';
import { catchError, throwError } from 'rxjs';
import { toApiError } from './api';

const SAFE_METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * The API refuses a state-changing request whose `X-XSRF-TOKEN` header does
 * not match the `XSRF-TOKEN` cookie with 403 `csrf_invalid`, and sets a
 * fresh cookie in that same answer. On a guest's first visit the very first
 * request is the link exchange (a POST), made before any cookie exists, so
 * this is the normal path rather than an error: the refused request did
 * nothing on the server and is sent once more with the new token (keeping
 * every other header, including an unlock's idempotency key). A second
 * refusal, or no readable cookie (cookies blocked), reaches the caller.
 *
 * Registered after Angular's own XSRF interceptor, which therefore does not
 * see the retry: the header is set here.
 */
export const csrfRetryInterceptor: HttpInterceptorFn = (request, next) => {
  if (SAFE_METHODS.has(request.method)) return next(request);
  const tokens = inject(HttpXsrfTokenExtractor);
  const sent = request.headers.get(XSRF_HEADER);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 403 &&
        toApiError(error).code === 'csrf_invalid'
      ) {
        const token = tokens.getToken();
        if (token && token !== sent) {
          return next(request.clone({ setHeaders: { [XSRF_HEADER]: token } }));
        }
      }
      return throwError(() => error);
    }),
  );
};
