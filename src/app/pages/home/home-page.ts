import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { GuestStay } from '@hapu/guest-contracts';
import { localDateIn } from '../../core/format/format';
import { Formatter } from '../../core/format/formatter';
import { GuestApi } from '../../core/api/guest-api';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { StayContext } from '../../core/stay/stay-context';
import { StaleNotice } from '../../shell/load-error';
import { Button } from '../../ui/button';
import { JourneySteps } from './journey-steps';
import { NextStepCard } from './next-step-card';
import { StayCard } from './stay-card';

/**
 * `/stay`: the next step first, then the stay card, the journey, and on the
 * last day the check-out reminder. Rendered by StayShell once the stay has
 * loaded.
 */
@Component({
  selector: 'app-home-page',
  imports: [Button, JourneySteps, NextStepCard, RouterLink, StaleNotice, StayCard, TranslatePipe],
  template: `
    @if (stay(); as s) {
      <h1 class="font-serif text-3xl leading-tight text-ink">{{ greeting() }}</h1>

      @if (context.stay.stale()) {
        <app-stale-notice class="mt-4" [loading]="context.stay.loading()" (retry)="refresh()" />
      }

      <app-next-step-card class="mt-5" [stay]="s" [hostMessage]="hostMessage()" />

      @if (checkOutToday()) {
        <section class="ui-card mt-4 p-5" aria-labelledby="checkout-heading">
          <h2 id="checkout-heading" class="text-lg font-semibold text-ink">
            {{ 'home.checkOut.title' | t }}
          </h2>
          <p class="mt-1 text-ink-muted">
            {{ 'home.checkOut.text' | t: { time: checkOutTime() } }}
          </p>
          <a appButton class="mt-4 w-full" routerLink="/stay/guide" fragment="guide-checkout">
            {{ 'home.checkOut.action' | t }}
          </a>
        </section>
      }

      <app-stay-card class="mt-4" [stay]="s" />

      @if (s.steps.length) {
        <app-journey-steps class="mt-6" [steps]="s.steps" />
      }

      @if (s.hasServices && s.status !== 'cancelled' && s.status !== 'departed') {
        <section class="ui-card mt-6 p-5" aria-labelledby="extras-heading">
          <h2 id="extras-heading" class="text-lg font-semibold text-ink">
            {{ 'home.extras.title' | t }}
          </h2>
          <p class="mt-1 text-ink-muted">{{ 'home.extras.text' | t }}</p>
          <a appButton class="mt-4 w-full" routerLink="/stay/services">
            {{ 'home.extras.action' | t }}
          </a>
        </section>
      }
    }
  `,
})
export class HomePage {
  private readonly i18n = inject(I18n);
  private readonly format = inject(Formatter);
  private readonly api = inject(GuestApi);
  protected readonly context = inject(StayContext);

  protected readonly stay = this.context.stay.value;
  protected readonly hostMessage = signal<string | null>(null);

  protected readonly greeting = computed(() => {
    const name = this.stay()?.leadGuestFirstName?.trim();
    return name ? this.i18n.t('home.greeting', { name }) : this.i18n.t('home.title');
  });

  protected readonly checkOutToday = computed(() => {
    const stay = this.stay();
    return (
      !!stay && stay.status === 'in_house' && localDateIn(stay.property.timezone) === stay.departure
    );
  });

  protected readonly checkOutTime = computed(() => {
    const stay = this.stay();
    return stay ? this.format.time(stay.checkOutUntil) : '';
  });

  constructor() {
    // The host's note lives on the check-in; fetch it only when there is one to show.
    let loadedFor: GuestStay['checkIn']['status'] | null = null;
    effect(() => {
      const status = this.stay()?.checkIn.status ?? null;
      if (status === loadedFor) return;
      loadedFor = status;
      if (status === 'changes_requested' || status === 'rejected') void this.loadHostMessage();
      else this.hostMessage.set(null);
    });
  }

  protected refresh(): void {
    void this.context.refresh();
  }

  private async loadHostMessage(): Promise<void> {
    try {
      this.hostMessage.set((await this.api.checkIn()).hostMessage?.trim() || null);
    } catch {
      // The step still says what to do; the message is a bonus.
    }
  }
}
