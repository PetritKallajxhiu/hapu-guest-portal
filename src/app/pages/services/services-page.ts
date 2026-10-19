import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  type GuestService,
  type GuestServiceRequest,
  ISO_DATE_PATTERN,
  SERVICE_REQUEST_NOTE_MAX_LENGTH,
} from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { focusQuietly } from '../../core/a11y/page-focus';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { Remote } from '../../core/api/remote';
import { Formatter } from '../../core/format/formatter';
import { I18n, type TranslationKey, TranslatePipe } from '../../core/i18n/i18n';
import { GuestSessionState } from '../../core/session/session-state';
import { StayContext } from '../../core/stay/stay-context';
import { HostLanguageNote } from '../../shell/host-language-note';
import { LoadError, StaleNotice } from '../../shell/load-error';
import { StatusView } from '../../shell/status-view';
import { Badge, type Tone } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { Field } from '../../ui/field';
import { TextInput } from '../../ui/form-controls';
import { Skeleton } from '../../ui/skeleton';
import { applyServerErrors, focusFirstInvalid } from '../../ui/validation';
import { servicePrice } from './service-price';

const STATUS_TONES: Readonly<Record<GuestServiceRequest['status'], Tone>> = {
  requested: 'info',
  confirmed: 'success',
  declined: 'danger',
  cancelled: 'neutral',
};

const MAX_QUANTITY = 50;

/**
 * `/stay/services`: extras the host offers (late check-out, transfers, a
 * crib), with prices in the host's currency formatted for the guest, and a
 * short request form. Payment is arranged with the host.
 */
@Component({
  selector: 'app-services-page',
  imports: [
    Badge,
    Button,
    Callout,
    Field,
    HostLanguageNote,
    LoadError,
    NgIcon,
    ReactiveFormsModule,
    Skeleton,
    StaleNotice,
    StatusView,
    TextInput,
    TranslatePipe,
  ],
  templateUrl: './services-page.html',
})
export class ServicesPage {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly format = inject(Formatter);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly stay = inject(StayContext).stay.value;
  protected readonly contentLanguage = inject(GuestSessionState).contentLanguage;

  protected readonly services = new Remote(() => this.api.services());
  protected readonly openFor = signal<string | null>(null);
  protected readonly sending = signal(false);
  protected readonly sendError = signal<ApiError | null>(null);
  protected readonly announcement = signal('');
  protected readonly noteMax = SERVICE_REQUEST_NOTE_MAX_LENGTH;
  protected readonly maxQuantity = MAX_QUANTITY;
  protected readonly statusTones = STATUS_TONES;

  protected readonly form = new FormGroup({
    quantity: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(MAX_QUANTITY)],
    }),
    date: new FormControl('', { nonNullable: true }),
    note: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(SERVICE_REQUEST_NOTE_MAX_LENGTH)],
    }),
  });
  protected readonly noteLength = signal(0);
  protected readonly noteHint = computed(() =>
    this.i18n.t('services.request.noteCount', {
      count: this.i18n.number(this.noteLength()),
      max: this.i18n.number(SERVICE_REQUEST_NOTE_MAX_LENGTH),
    }),
  );

  protected readonly sendErrorText = computed(() => {
    const error = this.sendError();
    return error ? this.i18n.t(errorTextKey(error)) : null;
  });

  constructor() {
    void this.services.load();
    this.form.controls.note.valueChanges.subscribe((note) => this.noteLength.set(note.length));
  }

  protected load(): void {
    void this.services.load();
  }

  protected price(service: GuestService): string {
    return servicePrice(this.i18n, this.format, service);
  }

  protected statusKey(status: GuestServiceRequest['status']): TranslationKey {
    return `services.requests.statuses.${status}`;
  }

  protected requestDate(request: GuestServiceRequest): string | null {
    return request.date ? this.format.date(request.date, 'long') : null;
  }

  protected start(service: GuestService): void {
    this.form.reset({ quantity: 1, date: '', note: '' });
    const date = this.form.controls.date;
    date.setValidators(
      service.requiresDate ? [Validators.required, Validators.pattern(ISO_DATE_PATTERN)] : [],
    );
    date.updateValueAndValidity();
    this.sendError.set(null);
    this.openFor.set(service.id);
    afterNextRender(
      {
        read: () =>
          this.host.querySelector<HTMLInputElement>(`#service-${service.id}-form input`)?.focus(),
      },
      { injector: this.injector },
    );
  }

  protected cancel(service: GuestService): void {
    this.openFor.set(null);
    this.focusHeading(service.id);
  }

  protected async submit(service: GuestService, formElement: HTMLFormElement): Promise<void> {
    if (this.sending()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      focusFirstInvalid(formElement, this.injector);
      return;
    }
    const { quantity, date, note } = this.form.getRawValue();
    this.sending.set(true);
    this.sendError.set(null);
    try {
      const updated = await this.api.requestService(service.id, {
        quantity,
        date: service.requiresDate ? date : null,
        note: note.trim() || null,
      });
      this.services.set(updated);
      this.openFor.set(null);
      this.announcement.set(this.i18n.t('services.request.sent'));
      this.focusHeading(service.id);
    } catch (error) {
      const apiError = toApiError(error);
      const unmatched = applyServerErrors(this.form, apiError.fieldErrors);
      if (apiError.fieldErrors.length && !unmatched.length)
        focusFirstInvalid(formElement, this.injector);
      else this.sendError.set(apiError);
    } finally {
      this.sending.set(false);
    }
  }

  private focusHeading(serviceId: string): void {
    afterNextRender(
      {
        read: () => {
          const heading = this.host.querySelector<HTMLElement>(`#service-${serviceId}-heading`);
          if (heading) focusQuietly(heading);
        },
      },
      { injector: this.injector },
    );
  }
}
