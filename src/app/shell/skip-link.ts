import { Component, DOCUMENT, inject } from '@angular/core';
import { focusQuietly } from '../core/a11y/page-focus';
import { TranslatePipe } from '../core/i18n/i18n';

/**
 * First focusable element on every page. A plain `href="#main"` would make
 * the router navigate to `/#main` (the base href is `/`), so the link moves
 * focus itself.
 */
@Component({
  selector: 'app-skip-link',
  imports: [TranslatePipe],
  template: `<a class="ui-skip-link" href="#main" (click)="skip($event)">{{
    'common.skipToContent' | t
  }}</a>`,
})
export class SkipLink {
  private readonly document = inject(DOCUMENT);

  protected skip(event: Event): void {
    event.preventDefault();
    const main = this.document.getElementById('main');
    if (main) focusQuietly(main);
  }
}
