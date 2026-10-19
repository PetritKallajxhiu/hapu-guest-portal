import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import type { AppIcon } from '../ui/icons';

/**
 * A full-page message with one heading, an explanation and up to one
 * primary action (projected), for link and session problems and empty pages.
 */
@Component({
  selector: 'app-status-view',
  imports: [NgIcon],
  host: { class: 'mx-auto flex max-w-md flex-col items-center py-10 text-center' },
  template: `
    <span
      class="mb-5 flex size-14 items-center justify-center rounded-full"
      [class]="
        tone() === 'warning' ? 'bg-warning-50 text-warning-700' : 'bg-brand-50 text-brand-700'
      "
      aria-hidden="true"
    >
      <ng-icon [name]="icon()" size="1.5rem" />
    </span>
    @if (level() === 1) {
      <h1 class="font-serif text-3xl leading-tight text-ink text-balance">{{ heading() }}</h1>
    } @else {
      <h2 class="font-serif text-2xl leading-tight text-ink text-balance">{{ heading() }}</h2>
    }
    @if (text(); as body) {
      <p class="mt-3 text-ink-muted text-pretty">{{ body }}</p>
    }
    <div class="mt-7 flex w-full flex-col items-stretch gap-3 empty:hidden">
      <ng-content />
    </div>
  `,
})
export class StatusView {
  readonly icon = input<AppIcon>('lucideInfo');
  readonly tone = input<'brand' | 'warning'>('brand');
  readonly heading = input.required<string>();
  /** 2 when the page already has its own h1 (an empty list inside a page). */
  readonly level = input<1 | 2>(1);
  readonly text = input<string | null>(null);
}
