import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { GuestAccessPoint, GuestPinReveal, GuestStay } from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { focusQuietly } from '../../core/a11y/page-focus';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import { GuestApi } from '../../core/api/guest-api';
import { formatCountdown } from '../../core/format/format';
import { Formatter } from '../../core/format/formatter';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { GuestSessionState } from '../../core/session/session-state';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { HostContact } from '../help/host-contact';
import { kindKey, STATE_TONES, stateLabelKey } from './access-labels';
import { DoorUnlock } from './door-unlock';

/**
 * One door in the order the guest reaches it: its state in words, the one
 * action that state allows (Open, Show code, or what is missing), the host's
 * instructions, and "Door didn't open?" with troubleshooting and contacts.
 */
@Component({
  selector: 'app-door-card',
  imports: [Badge, Button, HostContact, NgIcon, RouterLink, TranslatePipe],
  host: { class: 'ui-card block p-5' },
  templateUrl: './door-card.html',
  styles: `
    .door-open {
      --btn-height: 3.5rem;
      font-size: 1.0625rem;
    }
    .door-pin {
      font-family: var(--font-mono);
      font-size: 2.5rem;
      font-weight: 600;
      letter-spacing: 0.3em;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
      color: var(--color-ink);
      /* Letter spacing must not push the last digit off centre. */
      margin-inline-end: -0.3em;
    }
    .door-help summary::-webkit-details-marker {
      display: none;
    }
    .door-help summary {
      list-style: none;
    }
  `,
})
export class DoorCard {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly format = inject(Formatter);
  private readonly session = inject(GuestSessionState);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  readonly door = input.required<GuestAccessPoint>();
  readonly stay = input.required<GuestStay>();
  /** The guest still has to confirm the emailed code before doors can be opened. */
  readonly verificationPending = input(false);
  /** Position in the list, for unique ids. */
  readonly index = input(0);
  /** The API refused an unlock in a way that means this door changed: the page reloads the doors. */
  readonly outdated = output();

  protected readonly contentLanguage = this.session.contentLanguage;
  protected readonly textLanguage = this.session.textLanguage;
  /** One unlock controller per door: refreshed door data (same id) keeps the shown outcome. */
  private readonly doorId = computed(() => this.door().id);
  protected readonly unlock = computed(() => new DoorUnlock(this.doorId(), { api: this.api }));
  protected readonly view = computed(() => this.unlock().view());

  protected readonly pin = signal<GuestPinReveal | null>(null);
  protected readonly pinLoading = signal(false);
  protected readonly pinError = signal<ApiError | null>(null);

  /** Ticks once a second only while a retry-after wait is running. */
  private readonly now = signal(Date.now());
  private ticker: ReturnType<typeof setInterval> | null = null;

  protected readonly headingId = computed(() => `door-${this.index()}-heading`);
  protected readonly pinId = computed(() => `door-${this.index()}-pin`);
  protected readonly kind = computed(() => kindKey(this.door().kind));
  protected readonly stateLabel = computed(() => stateLabelKey(this.door().state));
  protected readonly tone = computed(() => STATE_TONES[this.door().state]);
  protected readonly zone = computed(() => this.stay().property.timezone);

  protected readonly opensAt = computed(() => {
    const from = this.door().availableFrom;
    if (!from) return this.i18n.t('access.states.not_yet_available.textNoTime');
    return this.i18n.t('access.states.not_yet_available.text', {
      date: this.format.instant(from, this.zone(), 'date'),
      time: this.format.instant(from, this.zone(), 'time'),
      relative: this.format.relative(from, new Date(this.now())),
    });
  });

  protected readonly pinValidUntil = computed(() => {
    const pin = this.pin();
    return pin
      ? this.i18n.t('access.pin.validUntil', {
          until: this.format.instant(pin.validUntil, this.zone(), 'dateTime'),
        })
      : '';
  });

  /** Digits spaced out for screen readers, so "4 8 1 9" is read digit by digit. */
  protected readonly spokenPin = computed(() => this.pin()?.pin.split('').join(' ') ?? '');

  protected readonly pinErrorText = computed(() => {
    const error = this.pinError();
    return error ? this.i18n.t(errorTextKey(error)) : null;
  });

  /** Seconds until the API allows another attempt, or 0. */
  protected readonly waitSeconds = computed(() => {
    const view = this.view();
    const retryAfter = 'retryAfter' in view ? view.retryAfter : null;
    if (!retryAfter) return 0;
    return Math.max(0, Math.ceil((Date.parse(retryAfter) - this.now()) / 1000));
  });

  protected readonly waitText = computed(() =>
    this.i18n.t('access.open.retryIn', { time: formatCountdown(this.waitSeconds()) }),
  );

  protected readonly blocked = computed(
    () => this.view().phase === 'sending' || this.waitSeconds() > 0,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.unlock().stop();
      this.stopTicker();
    });
  }

  protected async open(): Promise<void> {
    if (this.blocked()) return;
    await this.unlock().open();
    if (this.waitSeconds() > 0) this.startTicker();
    const view = this.view();
    if (view.phase === 'refused' && view.stale) this.outdated.emit();
  }

  protected async revealPin(): Promise<void> {
    if (this.pinLoading()) return;
    this.pinLoading.set(true);
    this.pinError.set(null);
    try {
      this.pin.set(await this.api.revealPin(this.door().id));
      // The "Show code" button is gone: focus lands on the code, which is then read out.
      this.focusAfterRender(() => this.host.querySelector<HTMLElement>(`#${this.pinId()}`));
    } catch (error) {
      this.pinError.set(toApiError(error));
    } finally {
      this.pinLoading.set(false);
    }
  }

  protected showPin(): void {
    if (!this.verificationPending()) void this.revealPin();
  }

  protected hidePin(): void {
    this.pin.set(null);
    this.focusAfterRender(() => this.host.querySelector<HTMLElement>('[data-pin-show]'));
  }

  private focusAfterRender(target: () => HTMLElement | null): void {
    afterNextRender(
      {
        read: () => {
          const element = target();
          if (!element) return;
          if (element.matches('button')) element.focus();
          else focusQuietly(element);
        },
      },
      { injector: this.injector },
    );
  }

  protected stateTextKey() {
    const state = this.door().state;
    return state === 'available' || state === 'not_yet_available'
      ? null
      : (`access.states.${state}.text` as const);
  }

  private startTicker(): void {
    this.stopTicker();
    this.now.set(Date.now());
    this.ticker = setInterval(() => {
      this.now.set(Date.now());
      if (this.waitSeconds() === 0) this.stopTicker();
    }, 1000);
  }

  private stopTicker(): void {
    if (this.ticker !== null) clearInterval(this.ticker);
    this.ticker = null;
  }
}
