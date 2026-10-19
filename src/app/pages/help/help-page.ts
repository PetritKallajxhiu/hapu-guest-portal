import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { mapsHref, telHref } from '../../core/links';
import { GuestSessionState } from '../../core/session/session-state';
import { StayContext } from '../../core/stay/stay-context';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { CopyField } from '../../ui/copy-field';
import { DialogService } from '../../ui/dialog';
import { addressLines } from '../home/address';
import { HostContact } from './host-contact';

/**
 * `/stay/help`: the host's contacts, the emergency number, what to do when a
 * door does not open, the address and booking reference, and signing out on
 * a shared phone.
 */
@Component({
  selector: 'app-help-page',
  imports: [Button, Callout, CopyField, HostContact, NgIcon, RouterLink, TranslatePipe],
  templateUrl: './help-page.html',
})
export class HelpPage {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly dialogs = inject(DialogService);
  private readonly session = inject(GuestSessionState);

  protected readonly stay = inject(StayContext).stay.value;
  protected readonly contentLanguage = this.session.contentLanguage;
  protected readonly signingOut = signal(false);
  protected readonly signOutError = signal<string | null>(null);

  protected readonly emergencyHref = computed(() => telHref(this.stay()?.emergency.number));
  protected readonly address = computed(() => {
    const stay = this.stay();
    return stay ? addressLines(stay.property.address, this.i18n.locale) : [];
  });
  protected readonly mapLink = computed(() => mapsHref(this.stay()?.property.location));

  protected async signOut(): Promise<void> {
    if (this.signingOut()) return;
    const confirmed = await this.dialogs.confirm({
      heading: this.i18n.t('help.signOut.confirm.title'),
      message: this.i18n.t('help.signOut.confirm.text'),
      confirmLabel: this.i18n.t('help.signOut.confirm.action'),
    });
    if (!confirmed) return;
    this.signingOut.set(true);
    this.signOutError.set(null);
    try {
      await this.api.endSession();
      this.session.report('signed_out');
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status === 401) this.session.report('signed_out');
      else this.signOutError.set(this.i18n.t(errorTextKey(apiError)));
    } finally {
      this.signingOut.set(false);
    }
  }
}
