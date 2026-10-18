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

/** Normalised error for every failed API call. Pages localise by `code`. */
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

  fieldError(field: string): string | null {
    return this.fieldErrors.find((e) => e.field === field)?.message ?? null;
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
    return new ApiError(error.status, 'internal_error', error.message);
  }
  return new ApiError(0, 'internal_error', 'Unexpected error');
}
