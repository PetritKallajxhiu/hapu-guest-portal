import { Clipboard } from '@angular/cdk/clipboard';
import { booleanAttribute, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { I18n } from '../core/i18n/i18n';
import { Button } from './button';
import { uniqueId } from './id';

type CopyState = 'idle' | 'copied' | 'failed';

/**
 * Read-only value with a copy button, for Wi-Fi names and passwords and the
 * booking reference. Confirms the copy visually and through a polite live
 * region; if the browser refuses, says how to copy by hand.
 *
 * ```html
 * <app-copy-field [label]="'guide.wifi.password' | t" [value]="wifi.password" mono />
 * ```
 */
@Component({
  selector: 'app-copy-field',
  imports: [Button, NgIcon],
  host: { class: 'block' },
  template: `
    <label [for]="inputId" class="mb-1.5 block text-sm font-medium text-ink">{{ label() }}</label>
    <div class="flex gap-2">
      <input
        [id]="inputId"
        class="ui-input"
        [attr.data-mono]="mono() ? '' : null"
        readonly
        spellcheck="false"
        autocomplete="off"
        [attr.lang]="valueLang()"
        [value]="value()"
        (focus)="selectAll($event)"
      />
      <button type="button" appButton class="min-w-24" (click)="copy()">
        <ng-icon [name]="state() === 'copied' ? 'lucideCheck' : 'lucideCopy'" aria-hidden="true" />
        {{ state() === 'copied' ? copiedText : copyText }}
        <span class="sr-only">{{ label() }}</span>
      </button>
    </div>
    <p
      class="mt-1.5 text-caption text-danger-700"
      [class.sr-only]="state() !== 'failed'"
      aria-live="polite"
    >
      @switch (state()) {
        @case ('copied') {
          {{ copiedMessage }}
        }
        @case ('failed') {
          {{ failedMessage }}
        }
      }
    </p>
  `,
})
export class CopyField {
  private readonly clipboard = inject(Clipboard);
  private readonly i18n = inject(I18n);

  readonly label = input.required<string>();
  readonly value = input.required<string>();
  /** Monospace for codes and passwords, where 0/O and l/1 must be told apart. */
  readonly mono = input(false, { transform: booleanAttribute });
  /** Language of the value when it is host-written text. */
  readonly valueLang = input<string | null>(null);

  protected readonly inputId = uniqueId('copy');
  protected readonly state = signal<CopyState>('idle');
  protected readonly copyText = this.i18n.t('common.copy.copy');
  protected readonly copiedText = this.i18n.t('common.copy.copied');
  protected readonly copiedMessage = this.i18n.t('common.copy.copiedMessage');
  protected readonly failedMessage = this.i18n.t('common.copy.failed');
  private resetTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  protected copy(): void {
    const copied = this.clipboard.copy(this.value());
    this.state.set(copied ? 'copied' : 'failed');
    clearTimeout(this.resetTimer);
    // The manual-copy advice stays until the next attempt; the confirmation fades.
    if (copied) this.resetTimer = setTimeout(() => this.state.set('idle'), 2500);
  }

  protected selectAll(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }
}
