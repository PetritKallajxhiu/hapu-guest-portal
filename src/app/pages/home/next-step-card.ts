import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { GuestStay } from '@hapu/guest-contracts';
import { Formatter } from '../../core/format/formatter';
import { I18n, type TranslationKey } from '../../core/i18n/i18n';
import { GuestSessionState } from '../../core/session/session-state';
import { Button } from '../../ui/button';
import { NEXT_STEP_LINKS, type NextStep, nextStep } from './next-step';

/** Action label per step; steps without an action only inform. */
const ACTION_KEYS: Readonly<Partial<Record<NextStep['kind'], TranslationKey>>> = {
  check_in: 'home.next.check_in.action',
  changes_requested: 'home.next.changes_requested.action',
  rejected: 'home.next.rejected.action',
  open: 'home.next.open.action',
  not_yet: 'home.next.not_yet.action',
  provisioning: 'home.next.provisioning.action',
  unavailable: 'home.next.unavailable.action',
  revoked: 'home.next.revoked.action',
  no_doors: 'home.next.no_doors.action',
  cancelled: 'home.next.cancelled.action',
};

/**
 * "What to do now": one heading, one sentence and at most one primary action,
 * chosen by `nextStep()` from the stay's state.
 */
@Component({
  selector: 'app-next-step-card',
  imports: [Button, RouterLink],
  host: { class: 'ui-card block border-brand-200 p-5' },
  template: `
    <section aria-labelledby="next-step-heading">
      <p class="ui-eyebrow">{{ eyebrow }}</p>
      <h2
        id="next-step-heading"
        class="mt-1 font-serif text-2xl leading-tight text-ink text-balance"
      >
        {{ title() }}
      </h2>
      <p class="mt-2 text-ink-muted text-pretty">{{ text() }}</p>

      @if (progress(); as p) {
        <p class="mt-3 text-sm font-medium text-ink">{{ p.label }}</p>
        <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-sunken" aria-hidden="true">
          <div class="h-full rounded-full bg-brand-600" [style.width.%]="p.percent"></div>
        </div>
      }

      @if (hostMessage(); as message) {
        <figure class="mt-4 rounded-control border-s-4 border-warning-500 bg-warning-50 px-4 py-3">
          <figcaption class="text-sm font-medium text-ink">{{ hostMessageLabel }}</figcaption>
          <blockquote class="mt-1 whitespace-pre-line text-ink" [attr.lang]="contentLanguage()">
            {{ message }}
          </blockquote>
        </figure>
      }

      @if (action(); as a) {
        <a appButton variant="primary" class="mt-5 w-full" [routerLink]="a.link">{{ a.label }}</a>
      }
    </section>
  `,
})
export class NextStepCard {
  private readonly i18n = inject(I18n);
  private readonly format = inject(Formatter);

  readonly stay = input.required<GuestStay>();
  /** The host's note when changes were requested or the check-in was refused. */
  readonly hostMessage = input<string | null>(null);

  protected readonly contentLanguage = inject(GuestSessionState).contentLanguage;
  protected readonly eyebrow = this.i18n.t('home.next.heading');
  protected readonly hostMessageLabel = this.i18n.t('checkIn.hostMessage');
  protected readonly step = computed(() => nextStep(this.stay()));

  protected readonly title = computed(() => {
    const step = this.step();
    if (step.kind === 'not_yet') {
      return step.from
        ? this.i18n.t('home.next.not_yet.title', this.when(step.from))
        : this.i18n.t('access.states.not_yet_available.textNoTime');
    }
    return this.i18n.t(`home.next.${step.kind}.title`);
  });

  protected readonly text = computed(() => {
    const step = this.step();
    const text = this.i18n.t(`home.next.${step.kind}.text`);
    if (step.kind === 'reviewing' && step.accessFrom) {
      return `${text} ${this.i18n.t('home.next.reviewing.accessFrom', this.when(step.accessFrom))}`;
    }
    return text;
  });

  protected readonly progress = computed(() => {
    const step = this.step();
    if (step.kind !== 'check_in' || step.total <= 0) return null;
    return {
      label: this.i18n.plural('home.next.check_in.progress', step.total, {
        done: this.i18n.number(step.done),
      }),
      percent: Math.round((Math.min(step.done, step.total) / step.total) * 100),
    };
  });

  protected readonly action = computed(() => {
    const kind = this.step().kind;
    const key = ACTION_KEYS[kind];
    const link = NEXT_STEP_LINKS[kind];
    return key && link ? { label: this.i18n.t(key), link: `/stay/${link}` } : null;
  });

  private when(instant: string) {
    const zone = this.stay().property.timezone;
    return {
      date: this.format.instant(instant, zone, 'date'),
      time: this.format.instant(instant, zone, 'time'),
    };
  }
}
