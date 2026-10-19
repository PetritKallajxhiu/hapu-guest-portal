import { Component, input } from '@angular/core';
import type { GuestStep, GuestStepKey, GuestStepState } from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { type TranslationKey, TranslatePipe } from '../../core/i18n/i18n';
import type { AppIcon } from '../../ui/icons';

const ICONS: Readonly<Record<GuestStepState, AppIcon>> = {
  done: 'lucideCircleCheck',
  current: 'lucideCircleDot',
  upcoming: 'lucideCircle',
  blocked: 'lucideCircleAlert',
  skipped: 'lucideCircleMinus',
};

/**
 * The journey as a short ordered list: check-in, host review, door access,
 * stay, check-out. Each step says its state in words (icons and colour only
 * repeat it), and the current one is marked `aria-current="step"`.
 */
@Component({
  selector: 'app-journey-steps',
  imports: [NgIcon, TranslatePipe],
  host: { class: 'block' },
  template: `
    <section aria-labelledby="journey-heading">
      <h2 id="journey-heading" class="text-lg font-semibold text-ink">
        {{ 'home.steps.heading' | t }}
      </h2>
      <ol class="mt-3 space-y-1">
        @for (step of steps(); track step.key) {
          <li
            class="flex items-center gap-3 rounded-control px-1 py-2"
            [class.bg-brand-50]="step.state === 'current'"
            [attr.aria-current]="step.state === 'current' ? 'step' : null"
          >
            <ng-icon
              [name]="icons[step.state]"
              size="1.25rem"
              class="shrink-0"
              [class.text-success-700]="step.state === 'done'"
              [class.text-brand-700]="step.state === 'current'"
              [class.text-ink-subtle]="step.state === 'upcoming' || step.state === 'skipped'"
              [class.text-warning-700]="step.state === 'blocked'"
              aria-hidden="true"
            />
            <span class="min-w-0 flex-1 text-ink" [class.font-medium]="step.state === 'current'">
              {{ keyLabel(step.key) | t }}
            </span>
            <span
              class="text-sm"
              [class.text-ink-subtle]="step.state !== 'blocked'"
              [class.text-warning-700]="step.state === 'blocked'"
            >
              {{ stateLabel(step.state) | t }}
            </span>
          </li>
        }
      </ol>
    </section>
  `,
})
export class JourneySteps {
  readonly steps = input.required<readonly GuestStep[]>();
  protected readonly icons = ICONS;

  protected keyLabel(key: GuestStepKey): TranslationKey {
    return `home.steps.keys.${key}`;
  }

  protected stateLabel(state: GuestStepState): TranslationKey {
    return `home.steps.states.${state}`;
  }
}
