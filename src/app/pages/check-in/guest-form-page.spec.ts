import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { GuestCheckIn } from '@hapu/guest-contracts';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import type { UiLanguage } from '../../core/i18n/languages';
import { provideAppIcons } from '../../ui/icons';
import { makeCheckIn, makePerson, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { CheckInStore } from './check-in-store';
import { GuestFormPage } from './guest-form-page';

async function render(checkIn: GuestCheckIn = makeCheckIn(), language: UiLanguage = 'en') {
  const api = {
    checkIn: vi.fn().mockResolvedValue(checkIn),
    updateGuest: vi.fn(),
    stay: vi.fn().mockResolvedValue(makeStay()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n(language),
      provideAppIcons(),
      provideRouter([]),
      CheckInStore,
      { provide: GuestApi, useValue: api },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(GuestFormPage);
  fixture.componentRef.setInput('guestId', 'g1');
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const field = (name: string) =>
    element.querySelector<HTMLInputElement | HTMLSelectElement>(`[name=${name}]`)!;
  const type = (name: string, value: string) => {
    const control = field(name);
    control.value = value;
    control.dispatchEvent(new Event(control instanceof HTMLSelectElement ? 'change' : 'input'));
  };
  const submit = async () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
  };
  return { fixture, element, api, navigate, field, type, submit };
}

function fillValid(type: (name: string, value: string) => void) {
  type('firstName', 'Ana');
  type('lastName', 'Demo');
  type('dateOfBirth', '1990-04-02');
  type('nationality', 'ES');
  type('documentType', 'passport');
  type('documentNumber', 'DEMO123');
}

describe('GuestFormPage', () => {
  it('says that details the host did not accept must change before the check-in goes again', async () => {
    const rejected = makeCheckIn({
      status: 'changes_requested',
      guests: [makePerson({ identityStatus: 'rejected' })],
    });
    const { element } = await render(rejected);
    expect(text(element.querySelector('#guest-rejected'))).toBe(
      'Your host could not accept these details. Correct them, then send your check-in again.',
    );
    TestBed.resetTestingModule();
    const { element: other } = await render();
    expect(other.querySelector('#guest-rejected')).toBeNull();
  });

  it('shows the fields the API asks for, labelled and in order', async () => {
    const { element } = await render();
    const labels = [...element.querySelectorAll('app-field label')].map((l) =>
      text(l).replace(' *', ''),
    );
    expect(labels).toEqual([
      'First name(s)',
      'Last name(s)',
      'Date of birth',
      'Nationality',
      'Document type',
      'Document number',
    ]);
  });

  it('wires labels, required state and autofill for the main guest', async () => {
    const { element, field } = await render();
    const firstName = field('firstName');
    expect(element.querySelector(`label[for="${firstName.id}"]`)).not.toBeNull();
    expect(firstName.getAttribute('aria-required')).toBe('true');
    expect(firstName.getAttribute('autocomplete')).toBe('given-name');
    expect(field('dateOfBirth').getAttribute('type')).toBe('date');
  });

  it('names countries and options in the interface language', async () => {
    const { field } = await render(makeCheckIn(), 'de');
    const nationality = field('nationality') as HTMLSelectElement;
    expect([...nationality.options].find((o) => o.value === 'AL')?.textContent?.trim()).toBe(
      'Albanien',
    );
    const documentType = field('documentType') as HTMLSelectElement;
    expect([...documentType.options].map((o) => o.textContent?.trim())).toEqual([
      'Bitte wählen…',
      'Reisepass',
      'Personalausweis',
    ]);
  });

  it('does not send an incomplete form and moves focus to the first problem', async () => {
    const { element, api, submit, field } = await render();
    await submit();
    expect(api.updateGuest).not.toHaveBeenCalled();
    expect(text(element.querySelector('[role=alert]'))).toBe(
      '6 fields need attention. Check the highlighted fields.',
    );
    expect(field('firstName').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(field('firstName'));
    expect(text(element)).toContain('This field is required.');
  });

  it('saves the typed data and continues to the review when everyone is ready', async () => {
    const { api, navigate, submit, type } = await render(
      makeCheckIn({ expectedGuests: { adults: 1, children: 0 } }),
    );
    fillValid(type);
    api.updateGuest.mockResolvedValue(
      makeCheckIn({
        expectedGuests: { adults: 1, children: 0 },
        guests: [makePerson({ complete: true, missingFields: [] })],
      }),
    );
    await submit();
    expect(api.updateGuest).toHaveBeenCalledWith('g1', {
      data: {
        firstName: 'Ana',
        lastName: 'Demo',
        dateOfBirth: '1990-04-02',
        nationality: 'ES',
        documentType: 'passport',
        documentNumber: 'DEMO123',
      },
    });
    expect(navigate).toHaveBeenCalledWith(['/stay/check-in/review']);
  });

  it('hides the fields only foreign guests are asked for once the guest chooses the property’s country', async () => {
    const base = makePerson();
    const foreignOnly = [
      { key: 'documentIssuingCountry', input: 'country', required: true, notForNationality: 'AL' },
      { key: 'entryDate', input: 'date', required: true, notForNationality: 'AL' },
      { key: 'entryPlace', input: 'text', required: true, notForNationality: 'AL' },
    ] as const;
    const person = makePerson({ fields: [...base.fields, ...foreignOnly] });
    const { fixture, element, api, submit, type } = await render(
      makeCheckIn({ expectedGuests: { adults: 1, children: 0 }, guests: [person] }),
    );
    const shown = (name: string) => element.querySelector(`[name=${name}]`) !== null;
    // Nationality not chosen yet: asked, like for any foreign guest.
    expect(foreignOnly.every((f) => shown(f.key))).toBe(true);

    type('nationality', 'AL');
    await settle(fixture);
    expect(foreignOnly.some((f) => shown(f.key))).toBe(false);
    type('nationality', 'DE');
    await settle(fixture);
    expect(foreignOnly.every((f) => shown(f.key))).toBe(true);
    type('nationality', 'AL');
    await settle(fixture);

    type('firstName', 'Arben');
    type('lastName', 'Demo');
    type('dateOfBirth', '1985-03-14');
    type('documentType', 'id_card');
    type('documentNumber', 'DEMO4521');
    api.updateGuest.mockResolvedValue(
      makeCheckIn({
        expectedGuests: { adults: 1, children: 0 },
        guests: [makePerson({ complete: true, missingFields: [] })],
      }),
    );
    await submit();
    // The hidden fields neither block the form nor go to the API.
    expect(api.updateGuest).toHaveBeenCalledWith('g1', {
      data: {
        firstName: 'Arben',
        lastName: 'Demo',
        dateOfBirth: '1985-03-14',
        nationality: 'AL',
        documentType: 'id_card',
        documentNumber: 'DEMO4521',
      },
    });
  });

  it('shows a rejected field on the field, in the guest’s language, not the API’s English', async () => {
    const { element, api, submit, type, field } = await render();
    fillValid(type);
    api.updateGuest.mockRejectedValue(
      new ApiError(422, 'validation_failed', 'invalid', [
        { field: 'data.documentNumber', message: 'documentNumber must match /^[A-Z0-9]+$/' },
      ]),
    );
    await submit();
    expect(field('documentNumber').getAttribute('aria-invalid')).toBe('true');
    expect(text(element)).toContain('This was not accepted. Check it and try again.');
    expect(text(element)).not.toContain('must match');
  });

  it('reports a lost connection without losing what was typed', async () => {
    const { element, api, submit, type, field } = await render();
    fillValid(type);
    api.updateGuest.mockRejectedValue(new ApiError(0, 'internal_error', 'offline'));
    await submit();
    expect(text(element.querySelector('[role=alert]'))).toBe(
      'We could not connect. Check your internet connection and try again.',
    );
    expect((field('firstName') as HTMLInputElement).value).toBe('Ana');
    expect(text(element)).toContain('Your changes are not saved yet.');
  });
});
