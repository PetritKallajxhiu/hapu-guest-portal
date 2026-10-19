import { Component, computed, input } from '@angular/core';
import { type TranslationKey, TranslatePipe } from '../core/i18n/i18n';
import type { SessionProblem } from '../core/session/session-state';
import type { AppIcon } from '../ui/icons';
import { StatusView } from './status-view';

const ICONS: Readonly<Record<SessionProblem, AppIcon>> = {
  no_session: 'lucideLink',
  session_ended: 'lucideClock',
  link_invalid: 'lucideCircleAlert',
  link_expired: 'lucideCalendarX',
  link_revoked: 'lucideBan',
  signed_out: 'lucideLogOut',
  cookies_blocked: 'lucideCircleAlert',
};

const WARNINGS: ReadonlySet<SessionProblem> = new Set(['link_invalid', 'cookies_blocked']);

/** What a guest sees when the portal cannot show their stay, and what to do about it. */
@Component({
  selector: 'app-session-problem',
  imports: [StatusView, TranslatePipe],
  template: `
    <app-status-view
      [icon]="icon()"
      [tone]="warning() ? 'warning' : 'brand'"
      [heading]="titleKey() | t"
      [text]="textKey() | t"
    >
      <p class="text-sm text-ink-subtle">{{ 'session.contactHint' | t }}</p>
    </app-status-view>
  `,
})
export class SessionProblemView {
  readonly problem = input.required<SessionProblem>();
  protected readonly icon = computed(() => ICONS[this.problem()]);
  protected readonly warning = computed(() => WARNINGS.has(this.problem()));
  protected readonly titleKey = computed<TranslationKey>(
    () => `session.problems.${this.problem()}.title`,
  );
  protected readonly textKey = computed<TranslationKey>(
    () => `session.problems.${this.problem()}.text`,
  );
}
