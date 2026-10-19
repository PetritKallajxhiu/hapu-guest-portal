import { inject, Service, signal } from '@angular/core';
import { toApiError } from '../api/api';
import { GuestApi } from '../api/guest-api';
import { I18n } from '../i18n/i18n';
import { normaliseLinkToken } from './link-token';
import { GuestSessionState, sessionProblemOf } from './session-state';

export type ExchangeState =
  | { readonly status: 'idle' }
  | { readonly status: 'exchanging' }
  | { readonly status: 'done' }
  /** The link itself is the problem; retrying cannot help. */
  | {
      readonly status: 'failed';
      readonly problem: 'link_invalid' | 'link_expired' | 'link_revoked';
    }
  /**
   * The API could not be reached, asked to slow down, or the browser refused
   * its cookies; the same link may work in a moment (or once cookies are allowed).
   */
  | {
      readonly status: 'retryable';
      readonly reason: 'network' | 'rate_limited' | 'server' | 'cookies';
    };

/**
 * Exchanges a guest-link secret for a session, once. The token is kept in
 * this object's memory only while a retry may still be needed (offline,
 * rate limited, server error) and is dropped as soon as the exchange succeeds
 * or the link is refused. It is never stored and never put back in a URL.
 */
@Service()
export class LinkExchange {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly sessionState = inject(GuestSessionState);

  private token: string | null = null;
  private running: Promise<void> | null = null;
  private readonly current = signal<ExchangeState>({ status: 'idle' });

  readonly state = this.current.asReadonly();

  /** Starts the exchange. A second call while one is running joins it. */
  start(rawToken: string): Promise<void> {
    if (this.running) return this.running;
    const token = normaliseLinkToken(rawToken);
    if (!token) {
      this.token = null;
      this.current.set({ status: 'failed', problem: 'link_invalid' });
      return Promise.resolve();
    }
    this.token = token;
    return this.exchange();
  }

  /** True while a link is kept for a retry: reloading the page now would lose it. */
  holdsLink(): boolean {
    return this.token !== null;
  }

  /** Tries again with the same link after a transient failure. */
  retry(): Promise<void> {
    if (this.running) return this.running;
    if (!this.token || this.current().status !== 'retryable') return Promise.resolve();
    return this.exchange();
  }

  private exchange(): Promise<void> {
    const token = this.token;
    if (!token) return Promise.resolve();
    this.current.set({ status: 'exchanging' });
    this.running = this.api
      .createSession({ token, language: this.i18n.apiLanguage })
      .then(
        (session) => {
          this.token = null;
          this.sessionState.establish(session);
          this.current.set({ status: 'done' });
        },
        (error: unknown) => {
          const apiError = toApiError(error);
          const problem = sessionProblemOf(apiError);
          if (problem === 'link_expired' || problem === 'link_revoked') {
            this.token = null;
            this.current.set({ status: 'failed', problem });
          } else if (apiError.network) {
            this.current.set({ status: 'retryable', reason: 'network' });
          } else if (apiError.code === 'rate_limited') {
            this.current.set({ status: 'retryable', reason: 'rate_limited' });
          } else if (apiError.code === 'csrf_invalid') {
            // Still refused after csrfRetryInterceptor's retry: the browser keeps no cookies
            // for this site. The link itself was never checked.
            this.current.set({ status: 'retryable', reason: 'cookies' });
          } else if (apiError.status >= 500) {
            this.current.set({ status: 'retryable', reason: 'server' });
          } else {
            // guest_link_invalid, validation_failed, not_found: the link is wrong.
            this.token = null;
            this.current.set({ status: 'failed', problem: 'link_invalid' });
          }
        },
      )
      .finally(() => (this.running = null));
    return this.running;
  }
}
