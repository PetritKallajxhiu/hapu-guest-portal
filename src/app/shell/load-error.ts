import { Component, computed, inject, input, output } from '@angular/core';
import type { ApiError } from '../core/api/api';
import { errorTextKey } from '../core/api/error-text';
import { I18n, TranslatePipe } from '../core/i18n/i18n';
import { Button } from '../ui/button';
import { Callout } from '../ui/callout';

/**
 * A failed load with a translated reason and a retry button. Announced when
 * it appears (role="alert"); the retry keeps focus on itself while loading.
 */
@Component({
  selector: 'app-load-error',
  imports: [Button, Callout, TranslatePipe],
  host: { class: 'block' },
  template: `
    <app-callout tone="danger" role="alert" [heading]="heading()">
      {{ message() }}
      <div calloutActions>
        <button type="button" appButton [loading]="loading()" (click)="retry.emit()">
          {{ 'common.actions.retry' | t }}
        </button>
      </div>
    </app-callout>
  `,
})
export class LoadError {
  private readonly i18n = inject(I18n);

  readonly heading = input<string | null>(null);
  readonly error = input.required<ApiError>();
  readonly loading = input(false);
  readonly retry = output();

  protected readonly message = computed(() => this.i18n.t(errorTextKey(this.error())));
}

/**
 * Shown above content that is still the last good copy because a refresh
 * failed (offline, weak signal), with a retry.
 */
@Component({
  selector: 'app-stale-notice',
  imports: [Button, Callout, TranslatePipe],
  host: { class: 'block' },
  template: `
    <app-callout tone="warning" role="status">
      {{ 'common.stale' | t }}
      <div calloutActions>
        <button type="button" appButton [loading]="loading()" (click)="retry.emit()">
          {{ 'common.actions.retry' | t }}
        </button>
      </div>
    </app-callout>
  `,
})
export class StaleNotice {
  readonly loading = input(false);
  readonly retry = output();
}
