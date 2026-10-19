import { effect, inject, Service } from '@angular/core';
import { GuestApi } from '../api/guest-api';
import { Remote } from '../api/remote';
import { I18n } from '../i18n/i18n';
import { GuestSessionState } from '../session/session-state';

/**
 * The stay every page of `/stay` builds on. Loaded by StayShell; the last
 * good copy stays in memory (never in browser storage: it holds names and
 * an address) so a failed refresh keeps the stay card on screen, and is
 * dropped as soon as the session ends (signed out, expired, revoked).
 */
@Service()
export class StayContext {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly sessionState = inject(GuestSessionState);

  readonly stay = new Remote(() => this.api.stay());

  constructor() {
    effect(() => {
      if (this.sessionState.problem()) this.stay.clear();
    });
  }

  /** Loads the stay and, in parallel, aligns the session language with the interface. */
  async start(): Promise<void> {
    await Promise.all([this.stay.load(), this.syncLanguage()]);
  }

  /** Reloads after the guest changed something (check-in submitted, details saved). */
  refresh(): Promise<void> {
    return this.stay.refresh();
  }

  /**
   * Host texts arrive in the session's language. If the guest changed the
   * interface language without reaching the API (offline, another tab), tell
   * the API now and reload the stay so its texts follow.
   */
  private async syncLanguage(): Promise<void> {
    try {
      const session = await this.api.session();
      this.sessionState.refresh(session);
      if (session.language === this.i18n.apiLanguage) return;
      this.sessionState.refresh(
        await this.api.updatePreferences({ language: this.i18n.apiLanguage }),
      );
      await this.stay.refresh();
    } catch {
      // Session problems are reported by the interceptor; a failed sync is retried next load.
    }
  }
}
