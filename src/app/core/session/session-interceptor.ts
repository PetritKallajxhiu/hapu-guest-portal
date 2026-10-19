import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { guestUrl, toApiError } from '../api/api';
import { GuestSessionState, sessionProblemOf } from './session-state';

const EXCHANGE_URL = guestUrl('/sessions');

/**
 * Turns "your session is over" answers from any guest endpoint into one
 * full-page message (see StayShell), instead of a confusing error on whatever
 * card asked last. The link exchange reports its own errors.
 */
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  const state = inject(GuestSessionState);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && request.url !== EXCHANGE_URL) {
        const problem = sessionProblemOf(toApiError(error));
        if (problem) state.report(problem);
      }
      return throwError(() => error);
    }),
  );
};
