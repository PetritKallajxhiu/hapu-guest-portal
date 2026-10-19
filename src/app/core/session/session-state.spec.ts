import { TestBed } from '@angular/core/testing';
import { ApiError } from '../api/api';
import { makeSession } from '../../../testing/fixtures';
import { GuestSessionState, sessionProblemOf } from './session-state';

describe('GuestSessionState', () => {
  it('maps API codes to the full-page messages, leaving door and form errors to their page', () => {
    const problem = (code: ApiError['code']) => sessionProblemOf(new ApiError(401, code, 'x'));
    expect(problem('guest_session_expired')).toBe('session_ended');
    expect(problem('guest_link_invalid')).toBe('link_invalid');
    expect(problem('guest_link_expired')).toBe('link_expired');
    expect(problem('guest_link_revoked')).toBe('link_revoked');
    expect(problem('unauthenticated')).toBe('no_session');
    expect(problem('verification_required')).toBeNull();
    expect(problem('csrf_invalid')).toBeNull();
  });

  it('says "open the link" to a visitor who never had a session here', () => {
    const state = TestBed.inject(GuestSessionState);
    state.report('no_session');
    expect(state.problem()).toBe('no_session');
  });

  it('says cookies are blocked when the cookie from a fresh exchange never comes back', () => {
    const state = TestBed.inject(GuestSessionState);
    state.establish(makeSession());
    state.report('no_session');
    expect(state.problem()).toBe('cookies_blocked');
    expect(state.session()).toBeNull();
  });

  it('trusts the cookie once an authenticated request worked', () => {
    const state = TestBed.inject(GuestSessionState);
    state.establish(makeSession());
    state.refresh(makeSession());
    state.report('no_session');
    expect(state.problem()).toBe('no_session');
  });

  it('labels host texts with the language they are really in', () => {
    const state = TestBed.inject(GuestSessionState);
    state.refresh(makeSession({ language: 'sq', availableLanguages: ['en'] }));
    expect(state.contentLanguage()).toBe('en');
    expect(state.textLanguage()).toBe('sq');
    state.refresh(makeSession({ language: 'sq', availableLanguages: ['sq', 'en'] }));
    expect(state.contentLanguage()).toBe('sq');
  });
});
