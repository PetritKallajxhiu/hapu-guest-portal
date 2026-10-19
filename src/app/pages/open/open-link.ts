import {
  afterNextRender,
  Component,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
} from '@angular/core';
import { Router } from '@angular/router';
import { focusPageHeading } from '../../core/a11y/page-focus';
import { I18n, type TranslationKey, TranslatePipe } from '../../core/i18n/i18n';
import { TranslatedTitleStrategy } from '../../core/i18n/title-strategy';
import { type ExchangeState, LinkExchange } from '../../core/session/link-exchange';
import { takeCapturedLinkToken } from '../../core/session/link-token';
import { PlainLayout } from '../../shell/plain-layout';
import { SessionProblemView } from '../../shell/session-problem';
import { StatusView } from '../../shell/status-view';
import { Button } from '../../ui/button';
import type { AppIcon } from '../../ui/icons';
import { Spinner } from '../../ui/spinner';

type RetryReason = Extract<ExchangeState, { status: 'retryable' }>['reason'];

const RETRY_ICONS: Readonly<Record<RetryReason, AppIcon>> = {
  network: 'lucideWifiOff',
  rate_limited: 'lucideClock',
  server: 'lucideCircleAlert',
  cookies: 'lucideCircleAlert',
};

/**
 * `/open`: where a guest link lands once its secret has left the address bar
 * (see link-token.ts). Exchanges the secret for a session and continues to
 * the stay, or explains why the link does not work. Opened without a link
 * (a bookmark, a reload after the exchange), it simply continues to the stay,
 * which knows whether a session exists.
 */
@Component({
  selector: 'app-open-link',
  imports: [Button, PlainLayout, SessionProblemView, Spinner, StatusView, TranslatePipe],
  template: `
    <app-plain-layout>
      @switch (state().status) {
        @case ('failed') {
          @if (problem(); as reason) {
            <app-session-problem [problem]="reason" />
          }
        }
        @case ('retryable') {
          <app-status-view
            [icon]="retryIcon()"
            tone="warning"
            [heading]="'session.retry.title' | t"
            [text]="retryText() | t"
          >
            <button type="button" appButton variant="primary" class="w-full" (click)="retry()">
              {{ 'common.actions.retry' | t }}
            </button>
          </app-status-view>
        }
        @default {
          <app-status-view
            icon="lucideKeyRound"
            [heading]="'session.opening.title' | t"
            [text]="'session.opening.text' | t"
          >
            <div class="flex justify-center">
              <app-spinner />
            </div>
          </app-status-view>
        }
      }
    </app-plain-layout>
  `,
})
export class OpenLink {
  private readonly exchange = inject(LinkExchange);
  private readonly router = inject(Router);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly i18n = inject(I18n);
  private readonly document = inject(DOCUMENT);
  private readonly titles = inject(TranslatedTitleStrategy);

  protected readonly state = this.exchange.state;

  constructor() {
    const token = takeCapturedLinkToken();
    if (token !== null) void this.exchange.start(token);
    else if (this.state().status === 'idle') void this.continue();

    // The tab title follows the message ("This stay has ended · Hapu").
    effect(() => this.titles.show(this.headingKey()));

    // Each new state replaces the whole message (and the retry button the guest
    // may have pressed), so focus follows to the new heading.
    let previous = this.state().status;
    effect(() => {
      const status = this.state().status;
      if (status === 'done') void this.continue();
      else if (status !== previous) this.focusHeadingAfterRender();
      previous = status;
    });
  }

  protected problem() {
    const state = this.state();
    return state.status === 'failed' ? state.problem : null;
  }

  private headingKey(): TranslationKey {
    const state = this.state();
    if (state.status === 'failed') return `session.problems.${state.problem}.title`;
    return state.status === 'retryable' ? 'session.retry.title' : 'session.opening.title';
  }

  private retryReason(): RetryReason {
    const state = this.state();
    return state.status === 'retryable' ? state.reason : 'network';
  }

  protected retryText() {
    return `session.retry.${this.retryReason()}` as const;
  }

  protected retryIcon(): AppIcon {
    return RETRY_ICONS[this.retryReason()];
  }

  protected retry(): void {
    void this.exchange.retry();
  }

  private focusHeadingAfterRender(): void {
    afterNextRender(
      {
        read: () => {
          const main = this.host.querySelector<HTMLElement>('main');
          if (main) focusPageHeading(main);
        },
      },
      { injector: this.injector },
    );
  }

  /**
   * On to the stay, replacing `/open` in the history. A language picked while
   * the link was being exchanged is applied by loading the stay afresh.
   */
  private continue(): Promise<boolean> {
    if (this.i18n.selected() !== this.i18n.language) {
      this.document.location.replace('/stay');
      return Promise.resolve(true);
    }
    return this.router.navigateByUrl('/stay', { replaceUrl: true });
  }
}
