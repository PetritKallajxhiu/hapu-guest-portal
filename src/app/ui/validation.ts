import { afterNextRender, type Injector } from '@angular/core';
import type { AbstractControl, ValidationErrors } from '@angular/forms';
import type { FieldError } from '@hapu/guest-contracts';
import type { I18n } from '../core/i18n/i18n';

/** Message overrides per validator key, e.g. `{ pattern: t('checkIn.errors.code') }`. */
export type ValidationMessages = Readonly<Record<string, string>>;

/** Error key used for messages returned by the API for a specific field. */
export const SERVER_ERROR_KEY = 'server';

function numberParam(error: unknown, key: string): number {
  if (typeof error !== 'object' || error === null || !(key in error)) return 0;
  const value = (error as Record<string, unknown>)[key];
  return typeof value === 'number' ? value : 0;
}

function defaultMessage(i18n: I18n, key: string, error: unknown): string {
  switch (key) {
    case 'required':
      return i18n.t('common.validation.required');
    case 'email':
      return i18n.t('common.validation.email');
    case 'minlength':
      return i18n.plural('common.validation.minLength', numberParam(error, 'requiredLength'));
    case 'maxlength':
      return i18n.plural('common.validation.maxLength', numberParam(error, 'requiredLength'));
    case 'min':
      return i18n.t('common.validation.min', { min: i18n.number(numberParam(error, 'min')) });
    case 'max':
      return i18n.t('common.validation.max', { max: i18n.number(numberParam(error, 'max')) });
    case 'pattern':
      return i18n.t('common.validation.pattern');
    case 'futureDate':
      return i18n.t('common.validation.futureDate');
    case SERVER_ERROR_KEY:
      // The API's field messages are English developer text; guests get a translated one.
      return i18n.t('common.validation.server');
    default:
      return i18n.t('common.validation.invalid');
  }
}

/**
 * The single message to show for a control's errors: a server message wins,
 * then `required`, then the first remaining error. Overrides replace the
 * default text for a key.
 */
export function validationMessage(
  i18n: I18n,
  errors: ValidationErrors | null,
  overrides: ValidationMessages = {},
): string | null {
  if (!errors) return null;
  const keys = Object.keys(errors);
  if (!keys.length) return null;
  const key = [SERVER_ERROR_KEY, 'required'].find((k) => k in errors) ?? keys[0]!;
  return overrides[key] ?? defaultMessage(i18n, key, errors[key]);
}

/**
 * Puts API field errors (`ApiError.fieldErrors`) on the matching controls as
 * `{ server: message }`, marking them touched so they show immediately. The
 * error clears as soon as the user edits the field. Returns the errors that
 * did not match a control, to summarise above the form.
 */
export function applyServerErrors(
  form: AbstractControl,
  fieldErrors: readonly FieldError[],
): FieldError[] {
  const unmatched: FieldError[] = [];
  for (const fieldError of fieldErrors) {
    const control = form.get(fieldError.field);
    if (!control) {
      unmatched.push(fieldError);
      continue;
    }
    control.setErrors({ ...control.errors, [SERVER_ERROR_KEY]: fieldError.message });
    control.markAsTouched();
  }
  return unmatched;
}

const INVALID_CONTROL = [
  '[aria-invalid="true"]',
  'input.ng-invalid:not(:disabled)',
  'select.ng-invalid:not(:disabled)',
  'textarea.ng-invalid:not(:disabled)',
].join(', ');

/** The first control in `container` that shows (or holds) an error, in document order. */
export function firstInvalidControl(container: HTMLElement): HTMLElement | null {
  return container.querySelector<HTMLElement>(INVALID_CONTROL);
}

/**
 * Moves focus to the first invalid control inside `container`. Call it after
 * a failed submit, passing the component's injector: in a zoneless app
 * `aria-invalid` is only written on the next render, so with an injector the
 * focus moves after that render.
 */
export function focusFirstInvalid(container: HTMLElement, injector?: Injector): void {
  const focus = () => firstInvalidControl(container)?.focus();
  if (injector) afterNextRender({ read: focus }, { injector });
  else focus();
}
