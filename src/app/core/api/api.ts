import { HttpErrorResponse } from '@angular/common/http';
import {
  ERROR_CODES,
  type ErrorCode,
  type FieldError,
  GUEST_API_BASE_PATH,
  type ProblemDetails,
} from '@hapu/guest-contracts';

/** Absolute path of a guest API endpoint, e.g. `guestUrl('/stay')` → `/api/v1/guest/stay`. */
export function guestUrl(path: string): string {
  return `${GUEST_API_BASE_PATH}${path}`;
}

/**
 * Normalised error for every failed API call. Pages show a translated text
 * chosen by `code` (see error-text.ts); `message` is English developer detail
 * and is never shown to guests.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly fieldErrors: FieldError[] = [],
    readonly problem: ProblemDetails | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** No answer from the server: offline, timed out, or blocked on the way. */
  get network(): boolean {
    return this.status === 0;
  }

  /** The request may not have reached the server, or failed there: worth retrying. */
  get transient(): boolean {
    return this.network || this.status >= 500 || this.code === 'rate_limited';
  }
}

function isProblem(body: unknown): body is ProblemDetails {
  return (
    typeof body === 'object' &&
    body !== null &&
    'status' in body &&
    'code' in body &&
    (ERROR_CODES as readonly string[]).includes(String((body as { code: unknown }).code))
  );
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof HttpErrorResponse) {
    if (isProblem(error.error)) {
      const problem = error.error;
      return new ApiError(
        problem.status,
        problem.code,
        problem.detail ?? problem.title,
        problem.errors ?? [],
        problem,
      );
    }
    const code: ErrorCode =
      error.status === 401
        ? 'unauthenticated'
        : error.status === 429
          ? 'rate_limited'
          : 'internal_error';
    return new ApiError(error.status, code, error.message);
  }
  return new ApiError(0, 'internal_error', 'Unexpected error');
}
