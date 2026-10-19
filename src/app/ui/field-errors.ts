import { Component, computed, inject, input } from '@angular/core';
import type { ValidationErrors } from '@angular/forms';
import { NgIcon } from '@ng-icons/core';
import { I18n } from '../core/i18n/i18n';
import { validationMessage, type ValidationMessages } from './validation';

/**
 * One actionable error message for a set of validation errors. <app-field>
 * renders it for its control; use it directly for group-level errors. The
 * visually hidden "Error:" prefix tells screen-reader users what the text is
 * when they reach it through `aria-describedby`.
 */
@Component({
  selector: 'app-field-errors',
  imports: [NgIcon],
  host: { class: 'block' },
  template: `
    @if (message(); as text) {
      <p class="flex items-start gap-1.5 text-caption text-danger-700">
        <ng-icon name="lucideCircleAlert" class="mt-0.5 shrink-0" aria-hidden="true" />
        <span
          ><span class="sr-only">{{ errorPrefix }} </span>{{ text }}</span
        >
      </p>
    }
  `,
})
export class FieldErrors {
  private readonly i18n = inject(I18n);

  readonly errors = input<ValidationErrors | null>(null);
  readonly messages = input<ValidationMessages>({});

  protected readonly errorPrefix = this.i18n.t('common.validation.prefix');
  protected readonly message = computed(() =>
    validationMessage(this.i18n, this.errors(), this.messages()),
  );
}
