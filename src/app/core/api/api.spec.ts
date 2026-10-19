import { HttpErrorResponse } from '@angular/common/http';
import { toApiError } from './api';
import { errorTextKey } from './error-text';

describe('toApiError', () => {
  it('keeps the problem’s code and field errors', () => {
    const error = toApiError(
      new HttpErrorResponse({
        status: 422,
        error: {
          type: 'about:blank',
          title: 'Unprocessable',
          status: 422,
          code: 'validation_failed',
          errors: [{ field: 'firstName', message: 'must not be empty' }],
        },
      }),
    );
    expect(error.code).toBe('validation_failed');
    expect(error.fieldErrors).toEqual([{ field: 'firstName', message: 'must not be empty' }]);
  });

  it('treats no answer as a network error', () => {
    const error = toApiError(new HttpErrorResponse({ status: 0, statusText: 'Request timeout' }));
    expect(error.network).toBe(true);
    expect(error.transient).toBe(true);
    expect(errorTextKey(error)).toBe('errors.network');
  });

  it('maps a bare gateway error to a translated server message, never to its raw text', () => {
    const error = toApiError(
      new HttpErrorResponse({
        status: 502,
        url: '/api/v1/guest/stay',
        error: '<html>Bad gateway</html>',
      }),
    );
    expect(error.code).toBe('internal_error');
    expect(errorTextKey(error)).toBe('errors.server');
  });

  it('recognises session problems without a problem body', () => {
    expect(toApiError(new HttpErrorResponse({ status: 401 })).code).toBe('unauthenticated');
  });
});
