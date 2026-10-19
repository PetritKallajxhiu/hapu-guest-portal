import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { GuestCategory, GuestCheckIn, GuestPerson } from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { focusQuietly } from '../../core/a11y/page-focus';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { GuestSessionState } from '../../core/session/session-state';
import { StayContext } from '../../core/stay/stay-context';
import { LoadError, StaleNotice } from '../../shell/load-error';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { DialogService } from '../../ui/dialog';
import { Skeleton } from '../../ui/skeleton';
import { CheckInStore } from './check-in-store';
import { CheckInStatusNotice } from './check-in-status';
import { guestLabel, guestProgress, guestRole } from './guest-label';

type PrimaryAction =
  | { readonly kind: 'guest'; readonly guest: GuestPerson; readonly label: string }
  | { readonly kind: 'add'; readonly category: GuestCategory; readonly label: string }
  | { readonly kind: 'review'; readonly label: string };

/**
 * `/stay/check-in`: who is staying and how far each guest's form is, with one
 * primary action: continue with the next guest, add the next guest, or
 * review and send.
 */
@Component({
  selector: 'app-check-in-overview',
  imports: [
    Button,
    Callout,
    CheckInStatusNotice,
    LoadError,
    NgIcon,
    RouterLink,
    Skeleton,
    StaleNotice,
    TranslatePipe,
  ],
  templateUrl: './check-in-overview.html',
})
export class CheckInOverview {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly dialogs = inject(DialogService);
  private readonly router = inject(Router);
  private readonly stayContext = inject(StayContext);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly store = inject(CheckInStore);
  protected readonly contentLanguage = inject(GuestSessionState).contentLanguage;

  protected readonly checkIn = this.store.checkIn.value;
  protected readonly busy = signal(false);
  protected readonly actionError = signal<ApiError | null>(null);
  protected readonly announcement = signal('');

  protected readonly guests = computed(() => {
    this.checkIn();
    return this.store.guests().map((guest, index) => ({
      guest,
      label: guestLabel(this.i18n, guest, index),
      role: guestRole(this.i18n, guest),
      progress: guestProgress(this.i18n, guest),
    }));
  });

  private readonly required = computed(() => {
    this.checkIn();
    return this.store.requiredGuests();
  });

  protected readonly progress = computed(() => {
    const checkIn = this.checkIn();
    if (!checkIn) return '';
    const scope =
      checkIn.registrationScope === 'lead_guest'
        ? checkIn.guests.filter((g) => g.isLead)
        : checkIn.guests;
    const done = scope.filter((g) => g.complete).length;
    return this.i18n.plural('checkIn.progress', this.required(), { done: this.i18n.number(done) });
  });

  protected readonly expected = computed(() => {
    const checkIn = this.checkIn();
    if (!checkIn) return '';
    const { adults, children } = checkIn.expectedGuests;
    const parts = [this.i18n.plural('common.counts.adults', adults)];
    if (children > 0) parts.push(this.i18n.plural('common.counts.children', children));
    const list = new Intl.ListFormat(this.i18n.locale, { type: 'conjunction' }).format(parts);
    return `${this.i18n.t('checkIn.guests.expected', { guests: list })} ${this.i18n.plural('checkIn.guests.limit', checkIn.maxGuests)}`;
  });

  protected readonly canAdd = computed(() => {
    const checkIn = this.checkIn();
    return (
      !!checkIn &&
      checkIn.editable &&
      checkIn.registrationScope === 'all_guests' &&
      checkIn.guests.length < checkIn.maxGuests
    );
  });

  protected readonly primary = computed<PrimaryAction | null>(() => {
    const checkIn = this.checkIn();
    if (!checkIn?.editable) return null;
    const next = this.store.nextIncomplete();
    const lead = checkIn.registrationScope === 'lead_guest';
    if (next && (!lead || next.isLead)) {
      const index = this.store.guests().indexOf(next);
      return {
        kind: 'guest',
        guest: next,
        label: this.i18n.t('checkIn.continueWith', { name: guestLabel(this.i18n, next, index) }),
      };
    }
    if (!lead && checkIn.guests.length < this.required()) {
      const adults = checkIn.guests.filter((g) => g.category === 'adult').length;
      const category: GuestCategory = adults < checkIn.expectedGuests.adults ? 'adult' : 'child';
      return {
        kind: 'add',
        category,
        label: this.i18n.t(
          category === 'adult' ? 'checkIn.guests.addAdult' : 'checkIn.guests.addChild',
        ),
      };
    }
    return { kind: 'review', label: this.i18n.t('checkIn.reviewAction') };
  });

  protected readonly actionErrorText = computed(() => {
    const error = this.actionError();
    return error ? this.i18n.t(errorTextKey(error)) : null;
  });

  constructor() {
    void this.store.checkIn.load();
  }

  protected reload(): void {
    void this.store.checkIn.load();
  }

  protected async add(category: GuestCategory): Promise<void> {
    if (this.busy()) return;
    const before = new Set(this.checkIn()?.guests.map((g) => g.id));
    this.busy.set(true);
    this.actionError.set(null);
    try {
      const updated = await this.api.addGuest({ category });
      this.store.set(updated);
      void this.stayContext.refresh();
      const added = updated.guests.find((g) => !before.has(g.id));
      if (added) await this.router.navigate(['/stay/check-in/guests', added.id]);
      else this.announcement.set(this.i18n.t('checkIn.guests.added'));
    } catch (error) {
      this.actionError.set(toApiError(error));
    } finally {
      this.busy.set(false);
    }
  }

  protected async remove(guest: GuestPerson, name: string): Promise<void> {
    if (this.busy()) return;
    const confirmed = await this.dialogs.confirm({
      heading: this.i18n.t('checkIn.guests.removeConfirm.title', { name }),
      message: this.i18n.t('checkIn.guests.removeConfirm.text'),
      confirmLabel: this.i18n.t('checkIn.guests.removeConfirm.action'),
      tone: 'danger',
    });
    if (!confirmed) return;
    this.busy.set(true);
    this.actionError.set(null);
    try {
      this.store.set(await this.api.removeGuest(guest.id));
      void this.stayContext.refresh();
      this.announcement.set(this.i18n.t('checkIn.guests.removed', { name }));
      // The removed row took the focused dialog opener with it.
      afterNextRender(
        {
          read: () => {
            const heading = this.host.querySelector<HTMLElement>('#guests-heading');
            if (heading) focusQuietly(heading);
          },
        },
        { injector: this.injector },
      );
    } catch (error) {
      this.actionError.set(toApiError(error));
    } finally {
      this.busy.set(false);
    }
  }

  protected introKey(checkIn: GuestCheckIn) {
    return `checkIn.intro.${checkIn.registrationScope}` as const;
  }
}
