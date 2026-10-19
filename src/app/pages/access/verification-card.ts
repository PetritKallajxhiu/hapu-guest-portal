import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  afterNextRender,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  type GuestAccess,
  type GuestVerificationState,
  VERIFICATION_CODE_LENGTH,
} from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { formatCountdown } from '../../core/format/format';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { Field } from '../../ui/field';
import { TextInput } from '../../ui/form-controls';
import { SERVER_ERROR_KEY } from '../../ui/validation';

const CODE_PATTERN = new RegExp(`^\\d{${VERIFICATION_CODE_LENGTH}}$`);

/**
 * Step-up before doors open (and the guide's private sections show), when
 * the property asks for it: a 6-digit code emailed to the booking address
 * (shown masked), a field for it, and a resend timer. The countdown is
 * visible but not announced every second; screen readers hear once when a
 * new code can be requested.
 */
@Component({
  selector: 'app-verification-card',
  imports: [Button, Callout, Field, NgIcon, ReactiveFormsModule, TextInput, TranslatePipe],
  host: { class: 'ui-card block border-warning-200 p-5' },
  templateUrl: './verification-card.html',
})
export class VerificationCard {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  readonly verification = input.required<GuestVerificationState>();
  /** The stay has doors to open; without, the code protects the arrival details only. */
  readonly doors = input(true);
  readonly verified = output<GuestAccess>();

  protected readonly code = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(CODE_PATTERN)],
  });
  protected readonly form = new FormGroup({ code: this.code });
  protected readonly codeMessages = {
    required: this.i18n.t('access.verification.format'),
    pattern: this.i18n.t('access.verification.format'),
    [SERVER_ERROR_KEY]: this.i18n.t('access.verification.invalid'),
  };

  protected readonly sentTo = signal<string | null>(null);
  protected readonly sending = signal(false);
  protected readonly confirming = signal(false);
  protected readonly error = signal<ApiError | null>(null);
  protected readonly resendAt = signal<number | null>(null);
  private readonly now = signal(Date.now());
  protected readonly announcement = signal('');
  private ticker: ReturnType<typeof setInterval> | null = null;

  protected readonly destination = computed(() => this.sentTo() ?? this.verification().destination);
  protected readonly secondsLeft = computed(() => {
    const at = this.resendAt();
    return at ? Math.max(0, Math.ceil((at - this.now()) / 1000)) : 0;
  });
  protected readonly countdown = computed(() =>
    this.i18n.t('access.verification.resendIn', { time: formatCountdown(this.secondsLeft()) }),
  );
  protected readonly errorText = computed(() => {
    const error = this.error();
    return error ? this.i18n.t(errorTextKey(error)) : null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTicker());
  }

  protected async send(): Promise<void> {
    if (this.sending() || this.secondsLeft() > 0) return;
    this.sending.set(true);
    this.error.set(null);
    try {
      const response = await this.api.sendVerificationCode();
      this.sentTo.set(response.destination);
      this.startTimer(Date.parse(response.resendAvailableAt));
      afterNextRender(
        { read: () => this.host.querySelector<HTMLInputElement>('input')?.focus() },
        { injector: this.injector },
      );
    } catch (error) {
      this.error.set(toApiError(error));
    } finally {
      this.sending.set(false);
    }
  }

  protected async confirm(): Promise<void> {
    if (this.confirming()) return;
    this.code.setValue(this.code.value.replace(/\D/g, ''));
    if (this.code.invalid) {
      this.code.markAsTouched();
      this.host.querySelector<HTMLInputElement>('input')?.focus();
      return;
    }
    this.confirming.set(true);
    this.error.set(null);
    try {
      this.verified.emit(await this.api.confirmVerification({ code: this.code.value }));
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.code === 'verification_invalid' || apiError.code === 'validation_failed') {
        this.code.setErrors({ [SERVER_ERROR_KEY]: true });
        this.code.markAsTouched();
        this.host.querySelector<HTMLInputElement>('input')?.focus();
      } else {
        this.error.set(apiError);
      }
    } finally {
      this.confirming.set(false);
    }
  }

  private startTimer(at: number): void {
    this.stopTicker();
    if (!Number.isFinite(at) || at <= Date.now()) {
      this.resendAt.set(null);
      return;
    }
    this.resendAt.set(at);
    this.now.set(Date.now());
    this.ticker = setInterval(() => {
      this.now.set(Date.now());
      if (this.secondsLeft() === 0) {
        this.stopTicker();
        this.announcement.set(this.i18n.t('access.verification.resendReady'));
      }
    }, 1000);
  }

  private stopTicker(): void {
    if (this.ticker !== null) clearInterval(this.ticker);
    this.ticker = null;
  }
}
