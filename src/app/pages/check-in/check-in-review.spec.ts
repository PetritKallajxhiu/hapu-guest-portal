import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { GuestCheckIn } from '@hapu/guest-contracts';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { provideAppIcons } from '../../ui/icons';
import { makeCheckIn, makePerson, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { CheckInReview } from './check-in-review';
import { CheckInStore } from './check-in-store';

const READY = makePerson({
  complete: true,
  missingFields: [],
  data: {
    firstName: 'Ana',
    lastName: 'Demo',
    dateOfBirth: '1990-04-02',
    nationality: 'ES',
    documentType: 'passport',
    documentNumber: 'DEMO123',
  },
});

async function render(checkIn: GuestCheckIn = makeCheckIn({ guests: [READY] })) {
  const api = {
    checkIn: vi.fn().mockResolvedValue(checkIn),
    submitCheckIn: vi.fn(),
    stay: vi.fn().mockResolvedValue(makeStay()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      CheckInStore,
      { provide: GuestApi, useValue: api },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(CheckInReview);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const submit = async () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
  };
  const tick = (key: string) => {
    const box = element.querySelector<HTMLInputElement>(`#consent-${key}`)!;
    box.click();
  };
  return { fixture, element, api, navigate, submit, tick };
}

describe('CheckInReview', () => {
  it('summarises each guest with readable values', async () => {
    const { element } = await render();
    const summary = text(element.querySelector('article'));
    expect(summary).toContain('Ana Demo');
    expect(summary).toContain('2 Apr 1990');
    expect(summary).toContain('Spain');
    expect(summary).toContain('Passport');
  });

  it('says who receives the data, why and for how long', async () => {
    const { element } = await render();
    const privacy = text(element.querySelector('[aria-labelledby=privacy-heading]'));
    expect(privacy).toContain('Villa Demo sh.p.k.');
    expect(privacy).toContain('Registration of guests is required by law.');
    expect(privacy).toContain('Kept for 5 years after departure.');
  });

  it('shows the consents as the API worded them, with safe links to the full text', async () => {
    const { element } = await render();
    expect(text(element.querySelector('label[for=consent-privacy_notice]'))).toContain(
      'I have read the privacy notice.',
    );
    const link = element.querySelector<HTMLAnchorElement>('a[href="https://host.example/privacy"]');
    expect(link?.target).toBe('_blank');
    expect(link?.rel).toBe('noopener noreferrer');
    expect(text(link)).toContain('(opens in a new tab)');
  });

  it('requires the required consents before sending, and says so next to the button', async () => {
    const { fixture, element, api, submit, tick } = await render();
    await submit();
    expect(api.submitCheckIn).not.toHaveBeenCalled();
    const box = element.querySelector('#consent-privacy_notice')!;
    expect(box.getAttribute('aria-invalid')).toBe('true');
    const error = element.querySelector(`#${box.getAttribute('aria-describedby')}`);
    expect(text(error)).toContain('Tick this box to continue.');
    expect(document.activeElement).toBe(box);
    // The messages under the boxes are easy to miss, so the button area says it too.
    const alertBeforeButton = () =>
      element.querySelector('button[type=submit]')?.previousElementSibling ?? null;
    expect(alertBeforeButton()?.getAttribute('role')).toBe('alert');
    expect(text(alertBeforeButton())).toBe('1 field needs attention. Check the highlighted field.');

    tick('privacy_notice');
    await settle(fixture);
    expect(element.querySelector('[role=alert]')).toBeNull();
  });

  it('sends the accepted consents and arrival time, then goes home', async () => {
    const { element, api, navigate, submit, tick } = await render();
    tick('privacy_notice');
    const time = element.querySelector<HTMLInputElement>('input[type=time]')!;
    time.value = '16:30';
    time.dispatchEvent(new Event('input'));
    api.submitCheckIn.mockResolvedValue(makeCheckIn({ status: 'submitted', editable: false }));
    await submit();
    expect(api.submitCheckIn).toHaveBeenCalledWith({
      acceptedConsents: ['privacy_notice'],
      arrivalTime: '16:30',
    });
    expect(navigate).toHaveBeenCalledWith(['/stay']);
  });

  it('sends guests whose details the API refused back to their form', async () => {
    const { element, api, submit, tick } = await render();
    tick('privacy_notice');
    api.submitCheckIn.mockRejectedValue(
      new ApiError(422, 'validation_failed', 'invalid', [
        { field: 'guests.g1.documentNumber', message: 'invalid' },
      ]),
    );
    await submit();
    const problems = element.querySelector('#review-problems');
    expect(text(problems)).toContain('Some details need attention');
    expect(problems?.querySelector('a')?.getAttribute('href')).toBe('/stay/check-in/guests/g1');
    expect(TestBed.inject(CheckInStore).takePendingErrors('g1')).toEqual([
      { field: 'documentNumber', message: 'invalid' },
    ]);
  });

  it('does not offer to send when a guest is still incomplete', async () => {
    const { element, api, submit, tick } = await render(makeCheckIn({ guests: [makePerson()] }));
    tick('privacy_notice');
    await submit();
    expect(api.submitCheckIn).not.toHaveBeenCalled();
    expect(text(element.querySelector('#review-problems'))).toContain('Complete Guest 1');
  });
});
