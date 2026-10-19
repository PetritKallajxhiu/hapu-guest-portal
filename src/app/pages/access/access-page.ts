import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { GuestAccess } from '@hapu/guest-contracts';
import { focusQuietly } from '../../core/a11y/page-focus';
import { GuestApi } from '../../core/api/guest-api';
import { Remote } from '../../core/api/remote';
import { Formatter } from '../../core/format/formatter';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { Connectivity } from '../../core/net/connectivity';
import { StayContext } from '../../core/stay/stay-context';
import { HostLanguageNote } from '../../shell/host-language-note';
import { LoadError, StaleNotice } from '../../shell/load-error';
import { StatusView } from '../../shell/status-view';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { Skeleton } from '../../ui/skeleton';
import { DoorCard } from './door-card';
import { VerificationCard } from './verification-card';

/** A door opening later is re-checked once when it opens; further than this, on the next visit. */
const MAX_SCHEDULED_REFRESH_MS = 12 * 60 * 60 * 1000;
/** Coming back to the tab refreshes door states, at most this often. */
const MIN_REFRESH_INTERVAL_MS = 30_000;

/**
 * `/stay/access`: the doors in the host's order. Door states come only from
 * the API. The page refreshes itself once when a door is due to open and
 * when the guest returns to the tab (throttled), never on a polling loop.
 */
@Component({
  selector: 'app-access-page',
  imports: [
    Button,
    Callout,
    DoorCard,
    HostLanguageNote,
    LoadError,
    RouterLink,
    Skeleton,
    StaleNotice,
    StatusView,
    TranslatePipe,
    VerificationCard,
  ],
  templateUrl: './access-page.html',
})
export class AccessPage {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly format = inject(Formatter);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly stay = inject(StayContext).stay.value;

  protected readonly access = new Remote(() => this.api.access());
  protected readonly justVerified = signal(false);
  private lastLoad = 0;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly verificationPending = computed(() => {
    const verification = this.access.value()?.verification;
    return !!verification && verification.required && !verification.verified;
  });

  protected readonly window = computed(() => {
    const access = this.access.value();
    const stay = this.stay();
    if (!access?.checkInTime || !access.checkOutTime || !stay) return null;
    const zone = stay.property.timezone;
    return this.i18n.t('access.window', {
      from: this.format.instant(access.checkInTime, zone),
      until: this.format.instant(access.checkOutTime, zone),
    });
  });

  /** "Times are local time at the property (…)" when the phone is set to another zone. */
  protected readonly zoneNote = computed(() => {
    const stay = this.stay();
    const zone = stay ? this.format.foreignTimeZone(stay.property.timezone) : null;
    return zone ? this.i18n.t('common.timeZone', { zone }) : null;
  });

  /** Some door has host-written instructions or troubleshooting worth a language note. */
  protected readonly hostTexts = computed(
    () =>
      this.access
        .value()
        ?.accessPoints.some((door) => door.instructions.trim() || door.troubleshooting.trim()) ??
      false,
  );

  constructor() {
    void this.load();

    const onVisible = () => {
      if (
        this.document.visibilityState === 'visible' &&
        Date.now() - this.lastLoad > MIN_REFRESH_INTERVAL_MS
      )
        void this.load();
    };
    this.document.addEventListener('visibilitychange', onVisible);

    const online = inject(Connectivity).online;
    let wasOnline = online();
    effect(() => {
      const now = online();
      if (now && !wasOnline && this.access.error()) void this.load();
      wasOnline = now;
    });

    effect(() => this.scheduleRefresh(this.access.value()));

    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('visibilitychange', onVisible);
      if (this.refreshTimer !== null) clearTimeout(this.refreshTimer);
    });
  }

  protected load(): Promise<void> {
    this.lastLoad = Date.now();
    return this.access.load();
  }

  protected onVerified(access: GuestAccess): void {
    this.access.set(access);
    this.justVerified.set(true);
    // The code form (and its focused button) is gone: focus the confirmation instead.
    afterNextRender(
      {
        read: () => {
          const done = this.host.querySelector<HTMLElement>('#access-verified');
          if (done) focusQuietly(done);
        },
      },
      { injector: this.injector },
    );
  }

  /** One timer for the next door that opens, so its button appears without a reload. */
  private scheduleRefresh(access: GuestAccess | null): void {
    if (this.refreshTimer !== null) clearTimeout(this.refreshTimer);
    this.refreshTimer = null;
    if (!access) return;
    const now = Date.now();
    const next = access.accessPoints
      .filter((door) => door.state === 'not_yet_available' && door.availableFrom)
      .map((door) => Date.parse(door.availableFrom ?? '') - now)
      .filter((delay) => delay > 0 && delay < MAX_SCHEDULED_REFRESH_MS)
      .sort((a, b) => a - b)[0];
    if (next !== undefined) this.refreshTimer = setTimeout(() => void this.load(), next + 2000);
  }
}
