import { computed, Service, signal } from '@angular/core';
import type { GuestSession, LanguageCode } from '@hapu/guest-contracts';
import type { ApiError } from '../api/api';

/** Why the portal cannot show a stay; each has its own full-page message. */
export type SessionProblem =
  'no_session' | 'session_ended' | 'link_invalid' | 'link_expired' | 'link_revoked' | 'signed_out';

/** The session problem an API error stands for, if any. */
export function sessionProblemOf(error: ApiError): SessionProblem | null {
  switch (error.code) {
    case 'guest_session_expired':
      return 'session_ended';
    case 'guest_link_invalid':
      return 'link_invalid';
    case 'guest_link_expired':
      return 'link_expired';
    case 'guest_link_revoked':
      return 'link_revoked';
    case 'unauthenticated':
      return 'no_session';
    default:
      // Other 401/403 answers (verification needed, door not allowed) belong to their page.
      return null;
  }
}

/**
 * What the portal knows about the guest session. The session token itself is
 * an httpOnly cookie the portal cannot read; this holds only its public
 * details and the reason when it stopped working.
 */
@Service()
export class GuestSessionState {
  private readonly current = signal<GuestSession | null>(null);
  private readonly issue = signal<SessionProblem | null>(null);

  readonly session = this.current.asReadonly();
  readonly problem = this.issue.asReadonly();

  /**
   * Language of host-written texts (guide, door instructions): the session
   * language when the host wrote content in it, else the first language they
   * did write in (the API's fallback). Used for `lang` attributes, so screen
   * readers pronounce an English guide correctly inside a German interface.
   */
  readonly contentLanguage = computed<LanguageCode | null>(() => {
    const session = this.current();
    if (!session) return null;
    return session.availableLanguages.includes(session.language)
      ? session.language
      : (session.availableLanguages[0] ?? session.language);
  });

  /** Language of texts Hapu itself sends (consents, notices, unlock guidance): the session's. */
  readonly textLanguage = computed<LanguageCode | null>(() => this.current()?.language ?? null);

  establish(session: GuestSession): void {
    this.current.set(session);
    this.issue.set(null);
  }

  /** The first problem wins: later failing requests do not change the message. */
  report(problem: SessionProblem): void {
    if (this.issue() === null) this.issue.set(problem);
    this.current.set(null);
  }
}
