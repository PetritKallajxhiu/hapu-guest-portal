import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  type GuestCheckIn,
  type GuestConsentKey,
  type GuestConsentRequirement,
  type GuestFormField,
  type GuestPerson,
  ISO_DATE_PATTERN,
  LOCAL_TIME_PATTERN,
} from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { Formatter } from '../../core/format/formatter';
import { I18n, TranslatePipe, TranslatePluralPipe } from '../../core/i18n/i18n';
import { safeExternalUrl } from '../../core/links';
import { GuestSessionState } from '../../core/session/session-state';
import { StayContext } from '../../core/stay/stay-context';
import { HostLanguageNote } from '../../shell/host-language-note';
import { LoadError } from '../../shell/load-error';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { Field } from '../../ui/field';
import { TextInput } from '../../ui/form-controls';
import { FieldErrors } from '../../ui/field-errors';
import { Skeleton } from '../../ui/skeleton';
import { focusFirstInvalid, SERVER_ERROR_KEY } from '../../ui/validation';
import { splitCheckInErrors } from './check-in-errors';
import { CheckInStatusNotice } from './check-in-status';
import { CheckInStore } from './check-in-store';
import { guestLabel, guestRole } from './guest-label';

interface GuestSummary {
  readonly guest: GuestPerson;
  readonly label: string;
  readonly role: string;
  readonly rows: readonly { readonly label: string; readonly value: string | null }[];
}

const optionalTime: ValidatorFn = (control) => {
  const value = String(control.value ?? '');
  return value && !LOCAL_TIME_PATTERN.test(value) ? { pattern: true } : null;
};

/**
 * `/stay/check-in/review`: everything the guests entered, who receives it,
 * why and for how long, the consents exactly as the API worded them, an
 * optional arrival time, and "Send check-in".
 */
@Component({
  selector: 'app-check-in-review',
  imports: [
    Button,
    Callout,
    CheckInStatusNotice,
    Field,
    FieldErrors,
    HostLanguageNote,
    LoadError,
    NgIcon,
    ReactiveFormsModule,
    RouterLink,
    Skeleton,
    TextInput,
    TranslatePipe,
    TranslatePluralPipe,
  ],
  templateUrl: './check-in-review.html',
})
export class CheckInReview {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly format = inject(Formatter);
  private readonly router = inject(Router);
  private readonly stayContext = inject(StayContext);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly session = inject(GuestSessionState);
  private readonly announcer = inject(LiveAnnouncer);
  protected readonly store = inject(CheckInStore);

  protected readonly checkIn = this.store.checkIn.value;
  protected readonly contentLanguage = this.session.contentLanguage;
  protected readonly textLanguage = this.session.textLanguage;
  protected readonly consentMessages = {
    required: this.i18n.t('checkIn.review.consents.mustAccept'),
  };
  protected readonly submitting = signal(false);
  protected readonly submitError = signal<ApiError | null>(null);
  /**
   * Fields still in the way after a send (usually an unticked confirmation),
   * announced next to the button: the messages under the boxes alone are easy
   * to miss. Updated as the guest fixes them.
   */
  protected readonly invalidCount = signal(0);
  /** Guests the API said need attention, with a link to each form. */
  protected readonly guestsToFix = signal<readonly { id: string; label: string }[]>([]);

  protected readonly form = new FormGroup({
    consents: new FormGroup<Record<string, FormControl<boolean>>>({}),
    arrivalTime: new FormControl('', { nonNullable: true, validators: [optionalTime] }),
  });

  protected readonly summaries = computed<readonly GuestSummary[]>(() => {
    this.checkIn();
    return this.store.guests().map((guest, index) => ({
      guest,
      label: guestLabel(this.i18n, guest, index),
      role: guestRole(this.i18n, guest),
      rows: guest.fields.map((field) => ({
        label: this.i18n.t(`checkIn.fields.${field.key}`),
        value: this.displayValue(field, guest.data[field.key]),
      })),
    }));
  });

  /** "Review and send" while it can be sent; "Details you sent" once it is read-only. */
  protected readonly heading = computed(() =>
    this.i18n.t(
      this.checkIn()?.editable === false ? 'checkIn.review.readOnlyTitle' : 'checkIn.review.title',
    ),
  );

  protected readonly incomplete = computed(() =>
    this.summaries().filter((s) => !s.guest.complete && this.mustRegister(s.guest)),
  );

  protected readonly submitErrorText = computed(() => {
    const error = this.submitError();
    return error ? this.i18n.t(errorTextKey(error)) : null;
  });

  private consentsFor: GuestCheckIn | null = null;

  constructor() {
    this.store.ensureLoaded();
    this.form.statusChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.invalidCount()) this.invalidCount.set(this.countInvalid());
    });
    effect(() => {
      const checkIn = this.checkIn();
      if (checkIn && !this.consentsFor) {
        this.consentsFor = checkIn;
        this.setUpForm(checkIn);
      }
    });
  }

  protected consentControl(key: GuestConsentKey): FormControl<boolean> | null {
    return this.form.controls.consents.controls[key] ?? null;
  }

  protected consentUrl(consent: GuestConsentRequirement): string | null {
    return safeExternalUrl(consent.url);
  }

  protected privacyUrl(checkIn: GuestCheckIn): string | null {
    const notice = checkIn.consents.find((c) => c.key === 'privacy_notice');
    return safeExternalUrl(notice?.url);
  }

  protected async submit(formElement: HTMLFormElement): Promise<void> {
    const checkIn = this.checkIn();
    if (!checkIn || this.submitting() || !checkIn.editable) return;
    this.submitError.set(null);
    this.guestsToFix.set([]);
    this.invalidCount.set(0);
    if (this.incomplete().length) {
      this.guestsToFix.set(this.incomplete().map((s) => ({ id: s.guest.id, label: s.label })));
      this.focusAfterRender('#review-problems');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.invalidCount.set(this.countInvalid());
      focusFirstInvalid(formElement, this.injector);
      return;
    }
    const consents = this.form.controls.consents.controls;
    const accepted = checkIn.consents
      .map((c) => c.key)
      .filter((key) => consents[key]?.value === true);
    const arrivalTime = this.form.controls.arrivalTime.value.trim() || null;

    this.submitting.set(true);
    try {
      this.store.set(await this.api.submitCheckIn({ acceptedConsents: accepted, arrivalTime }));
      void this.announcer.announce(this.i18n.t('checkIn.status.submitted.title'), 'polite');
      await this.stayContext.refresh();
      await this.router.navigate(['/stay']);
    } catch (error) {
      this.handleSubmitError(toApiError(error), formElement);
    } finally {
      this.submitting.set(false);
    }
  }

  private handleSubmitError(error: ApiError, formElement: HTMLFormElement): void {
    const checkIn = this.checkIn();
    const guests = this.store.guests();
    const { byGuest, other } = splitCheckInErrors(
      error.fieldErrors,
      guests.map((g) => g.id),
    );
    if (byGuest.size) {
      this.store.setPendingErrors(byGuest);
      this.guestsToFix.set(
        guests
          .map((guest, index) => ({ guest, label: guestLabel(this.i18n, guest, index) }))
          .filter(({ guest }) => byGuest.has(guest.id))
          .map(({ guest, label }) => ({ id: guest.id, label })),
      );
    }
    let fieldShown = false;
    const arrival = other.find((e) => e.field === 'arrivalTime');
    if (arrival) {
      this.form.controls.arrivalTime.setErrors({ [SERVER_ERROR_KEY]: arrival.message });
      this.form.controls.arrivalTime.markAsTouched();
      fieldShown = true;
    }
    if (
      error.code === 'consent_required' ||
      other.some((e) => e.field.startsWith('acceptedConsents'))
    ) {
      this.form.controls.consents.markAllAsTouched();
      for (const consent of checkIn?.consents ?? []) {
        const control = this.consentControl(consent.key);
        if (consent.required && control && !control.value) control.setErrors({ required: true });
      }
      fieldShown = true;
    }
    if (error.code === 'check_in_incomplete' || error.code === 'check_in_closed') {
      void this.store.checkIn.refresh();
    }
    if (byGuest.size) {
      this.focusAfterRender('#review-problems');
    } else if (fieldShown) {
      this.invalidCount.set(this.countInvalid());
      focusFirstInvalid(formElement, this.injector);
    } else {
      this.submitError.set(error);
    }
  }

  private countInvalid(): number {
    const consents = Object.values(this.form.controls.consents.controls);
    return [...consents, this.form.controls.arrivalTime].filter((c) => c.invalid).length;
  }

  private setUpForm(checkIn: GuestCheckIn): void {
    const group = this.form.controls.consents;
    for (const consent of checkIn.consents) {
      group.addControl(
        consent.key,
        new FormControl(false, {
          nonNullable: true,
          validators: consent.required ? [Validators.requiredTrue] : [],
        }),
      );
    }
    if (checkIn.arrivalTime && LOCAL_TIME_PATTERN.test(checkIn.arrivalTime)) {
      this.form.controls.arrivalTime.setValue(checkIn.arrivalTime);
    }
  }

  private mustRegister(guest: GuestPerson): boolean {
    return this.checkIn()?.registrationScope !== 'lead_guest' || guest.isLead;
  }

  private displayValue(field: GuestFormField, value: unknown): string | null {
    const text = typeof value === 'string' ? value.trim() : '';
    if (!text) return null;
    switch (field.input) {
      case 'date':
        return ISO_DATE_PATTERN.test(text) ? this.format.date(text, 'withYear') : text;
      case 'country':
        return this.i18n.regionName(text);
      case 'select':
        return this.i18n.find(`checkIn.options.${field.key}.${text}`) ?? text;
      default:
        return text;
    }
  }

  private focusAfterRender(selector: string): void {
    const focus = () => this.host.querySelector<HTMLElement>(selector)?.focus();
    afterNextRender({ read: focus }, { injector: this.injector });
  }
}
