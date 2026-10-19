import { FormControl } from '@angular/forms';
import { makePerson } from '../../../testing/fixtures';
import { splitCheckInErrors } from './check-in-errors';
import {
  autocompleteFor,
  buildGuestForm,
  documentSides,
  fieldValidators,
  personalData,
  personName,
} from './guest-fields';

const TODAY = '2026-07-01';

describe('guest form fields', () => {
  it('builds one control per API field, filled with what was saved', () => {
    const form = buildGuestForm(makePerson({ data: { firstName: 'Maria' } }), TODAY);
    expect(Object.keys(form.controls)).toEqual([
      'firstName',
      'lastName',
      'dateOfBirth',
      'nationality',
      'documentType',
      'documentNumber',
    ]);
    expect(form.controls['firstName']!.value).toBe('Maria');
    expect(form.controls['lastName']!.value).toBe('');
  });

  it('requires exactly what the API marks as required', () => {
    const control = (required: boolean) =>
      new FormControl('', fieldValidators({ key: 'placeOfBirth', input: 'text', required }, TODAY));
    expect(control(true).errors).toEqual({ required: true });
    expect(control(false).errors).toBeNull();
  });

  it('checks shape: lengths, dates in the past, country codes, listed options', () => {
    const check = (field: Parameters<typeof fieldValidators>[0], value: string) =>
      new FormControl(value, fieldValidators(field, TODAY)).errors;
    expect(
      check({ key: 'documentNumber', input: 'text', required: true, maxLength: 5 }, '123456'),
    ).toMatchObject({ maxlength: {} });
    expect(check({ key: 'dateOfBirth', input: 'date', required: true }, '2030-01-01')).toEqual({
      futureDate: true,
    });
    expect(
      check({ key: 'documentExpiryDate', input: 'date', required: true }, '2030-01-01'),
    ).toBeNull();
    expect(
      check({ key: 'nationality', input: 'country', required: true }, 'Albania'),
    ).toMatchObject({ pattern: {} });
    expect(
      check({ key: 'sex', input: 'select', required: true, options: ['female', 'male'] }, 'other'),
    ).toEqual({ invalid: true });
    expect(check({ key: 'email', input: 'email', required: false }, 'not-an-email')).toMatchObject({
      email: true,
    });
  });

  it('saves trimmed values, drops emptied fields and keeps data the form does not show', () => {
    const person = makePerson({
      data: { firstName: 'Old', lastName: 'Name', placeOfBirth: 'Durrës' },
    });
    const form = buildGuestForm(person, TODAY);
    form.controls['firstName']!.setValue('  María José ');
    form.controls['lastName']!.setValue('');
    form.controls['nationality']!.setValue('es');
    expect(personalData(person, form)).toEqual({
      firstName: 'María José',
      nationality: 'ES',
      placeOfBirth: 'Durrës',
    });
  });

  it('lets only the main guest’s browser autofill their own details', () => {
    expect(autocompleteFor('firstName', true)).toBe('given-name');
    expect(autocompleteFor('dateOfBirth', true)).toBe('bday');
    expect(autocompleteFor('firstName', false)).toBe('off');
    expect(autocompleteFor('documentNumber', true)).toBe('off');
  });

  it('asks for the passport photo page or both sides of a card', () => {
    expect(documentSides('passport', true)).toEqual(['photo_page']);
    expect(documentSides('id_card', true)).toEqual(['front', 'back']);
    expect(documentSides('', true)).toEqual([]);
    expect(documentSides(undefined, false)).toEqual(['front', 'back']);
  });

  it('names a guest from what they typed', () => {
    expect(personName({ firstName: ' Ana ', lastName: 'Hoxha' })).toBe('Ana Hoxha');
    expect(personName({})).toBeNull();
  });
});

describe('splitCheckInErrors', () => {
  it('maps guests.<id>.<field> back to each guest’s own fields', () => {
    const result = splitCheckInErrors(
      [
        { field: 'guests.g1.documentNumber', message: 'invalid' },
        { field: 'guests.g2.data.dateOfBirth', message: 'required' },
        { field: 'guests.gone.firstName', message: 'x' },
        { field: 'acceptedConsents', message: 'privacy_notice is required' },
      ],
      ['g1', 'g2'],
    );
    expect(result.byGuest.get('g1')).toEqual([{ field: 'documentNumber', message: 'invalid' }]);
    expect(result.byGuest.get('g2')).toEqual([{ field: 'dateOfBirth', message: 'required' }]);
    expect(result.other.map((e) => e.field)).toEqual(['guests.gone.firstName', 'acceptedConsents']);
  });
});
