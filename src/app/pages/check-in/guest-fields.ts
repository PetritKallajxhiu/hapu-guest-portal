import { FormControl, FormGroup, type ValidatorFn, Validators } from '@angular/forms';
import {
  COUNTRY_CODE_PATTERN,
  type DocumentSide,
  type DocumentType,
  GUEST_ADDRESS_MAX_LENGTH,
  GUEST_EMAIL_MAX_LENGTH,
  GUEST_PHONE_MAX_LENGTH,
  GUEST_TEXT_MAX_LENGTH,
  type GuestFieldKey,
  type GuestFormField,
  type GuestPerson,
  type GuestPersonalData,
  ISO_DATE_PATTERN,
  type IsoDate,
} from '@hapu/guest-contracts';

export type GuestForm = FormGroup<Record<string, FormControl<string>>>;

/** Dates that describe the past: a birth or an issue date cannot be later than today. */
const PAST_DATES: ReadonlySet<GuestFieldKey> = new Set([
  'dateOfBirth',
  'documentIssueDate',
  'visaIssueDate',
]);

/** Free-text fields that hold an address rather than a name or number. */
const LONG_TEXT: ReadonlySet<GuestFieldKey> = new Set(['residenceAddress']);

/** The contract's length limit when the API does not send one for the field. */
function defaultMaxLength(field: GuestFormField): number {
  if (field.input === 'email') return GUEST_EMAIL_MAX_LENGTH;
  if (field.input === 'tel') return GUEST_PHONE_MAX_LENGTH;
  return LONG_TEXT.has(field.key) ? GUEST_ADDRESS_MAX_LENGTH : GUEST_TEXT_MAX_LENGTH;
}

function notAfter(today: IsoDate): ValidatorFn {
  return (control) => {
    const value = String(control.value ?? '');
    return ISO_DATE_PATTERN.test(value) && value > today ? { futureDate: true } : null;
  };
}

function oneOf(options: readonly string[]): ValidatorFn {
  return (control) => {
    const value = String(control.value ?? '');
    return value && !options.includes(value) ? { invalid: true } : null;
  };
}

/**
 * Validators for one API field. The API decides which fields exist and which
 * are required (that is the jurisdiction's call, never the portal's); the
 * portal only checks shape so mistakes show before a round trip.
 */
export function fieldValidators(field: GuestFormField, today: IsoDate): ValidatorFn[] {
  const validators: ValidatorFn[] = [];
  if (field.required) validators.push(Validators.required);
  switch (field.input) {
    case 'text':
    case 'tel':
    case 'email': {
      validators.push(Validators.maxLength(field.maxLength ?? defaultMaxLength(field)));
      if (field.input === 'email') validators.push(Validators.email);
      break;
    }
    case 'date':
      validators.push(Validators.pattern(ISO_DATE_PATTERN));
      if (PAST_DATES.has(field.key)) validators.push(notAfter(today));
      break;
    case 'country':
      validators.push(Validators.pattern(COUNTRY_CODE_PATTERN));
      break;
    case 'select':
      if (field.options?.length) validators.push(oneOf(field.options));
      break;
  }
  return validators;
}

export function buildGuestForm(person: GuestPerson, today: IsoDate): GuestForm {
  const controls: Record<string, FormControl<string>> = {};
  for (const field of person.fields) {
    const value = person.data[field.key];
    controls[field.key] = new FormControl(typeof value === 'string' ? value : '', {
      nonNullable: true,
      validators: fieldValidators(field, today),
    });
  }
  return new FormGroup(controls);
}

/** Whether the chosen nationality hides a field only foreign guests are asked for. */
export function hiddenByNationality(field: GuestFormField, nationality: string): boolean {
  return field.notForNationality !== undefined && field.notForNationality === nationality;
}

/**
 * Disables the fields the chosen nationality hides (`notForNationality`, e.g.
 * the entry date once an Albanian guest chooses Albania), so they are neither
 * validated nor sent, and enables them again if the nationality changes back.
 */
export function applyNationality(person: GuestPerson, form: GuestForm): void {
  const nationality = form.controls['nationality']?.value ?? '';
  for (const field of person.fields) {
    const control = form.controls[field.key];
    if (!control) continue;
    const hidden = hiddenByNationality(field, nationality);
    if (hidden && control.enabled) control.disable({ emitEvent: false });
    else if (!hidden && control.disabled) control.enable({ emitEvent: false });
  }
}

/**
 * The data to save, following the API's partial-update rules
 * (`UpdateGuestRequest`): every field the form shows is sent, trimmed, and an
 * emptied field is sent as `''`, which clears it. Fields the chosen
 * nationality hides are left out; the API drops them, as it drops other fields
 * no longer collected (e.g. foreign-guest fields after the nationality changed).
 */
export function personalData(person: GuestPerson, form: GuestForm): GuestPersonalData {
  const data: Record<string, string> = {};
  for (const field of person.fields) {
    if (form.controls[field.key]?.disabled) continue;
    const value = form.controls[field.key]?.value.trim() ?? '';
    data[field.key] = field.input === 'country' ? value.toUpperCase() : value;
  }
  // `''` is the API's "clear this field"; the contract types only filled values.
  return data as GuestPersonalData;
}

/**
 * `autocomplete` tokens let the main guest's browser fill their own details
 * (WCAG 1.3.5). Companions' forms get none: the browser would offer the
 * main guest's data.
 */
const AUTOCOMPLETE: Readonly<Partial<Record<GuestFieldKey, string>>> = {
  firstName: 'given-name',
  lastName: 'family-name',
  sex: 'sex',
  dateOfBirth: 'bday',
  email: 'email',
  phone: 'tel',
  residenceCountry: 'country',
  residenceCity: 'address-level2',
  residenceAddress: 'street-address',
};

export function autocompleteFor(key: GuestFieldKey, isLead: boolean): string {
  return (isLead && AUTOCOMPLETE[key]) || 'off';
}

/** Names are capitalised as words; document numbers as capitals; the rest as typed. */
export function autocapitalizeFor(key: GuestFieldKey): string | null {
  switch (key) {
    case 'firstName':
    case 'lastName':
    case 'placeOfBirth':
    case 'residenceCity':
    case 'entryPlace':
      return 'words';
    case 'documentNumber':
    case 'visaNumber':
      return 'characters';
    case 'email':
      return 'none';
    default:
      return null;
  }
}

/**
 * Photos a document needs: the photo page of a passport, both sides of a card.
 * Without a document type field the guest is asked for both sides.
 */
export function documentSides(
  documentType: DocumentType | '' | undefined,
  hasTypeField: boolean,
): DocumentSide[] {
  if (!hasTypeField) return ['front', 'back'];
  if (!documentType) return [];
  return documentType === 'passport' ? ['photo_page'] : ['front', 'back'];
}

/** "Ana Demo", or null before a name was typed. */
export function personName(data: GuestPersonalData): string | null {
  const name = [data.firstName, data.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' ');
  return name || null;
}
