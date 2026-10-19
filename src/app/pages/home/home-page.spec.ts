import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { GuestStay } from '@hapu/guest-contracts';
import { GuestApi } from '../../core/api/guest-api';
import { StayContext } from '../../core/stay/stay-context';
import type { UiLanguage } from '../../core/i18n/languages';
import { provideAppIcons } from '../../ui/icons';
import { makeCheckIn, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { HomePage } from './home-page';

async function render(stay: GuestStay, language: UiLanguage = 'en', locale?: string) {
  const api = {
    checkIn: vi
      .fn()
      .mockResolvedValue(makeCheckIn({ hostMessage: 'Please add the passport photo.' })),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n(language, locale),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
    ],
  });
  TestBed.inject(StayContext).stay.set(stay);
  const fixture = TestBed.createComponent(HomePage);
  await settle(fixture);
  return { element: fixture.nativeElement as HTMLElement, api };
}

describe('HomePage', () => {
  it('greets the guest and leads with one next step and one primary action', async () => {
    const { element } = await render(makeStay());
    expect(text(element.querySelector('h1'))).toBe('Welcome, Maria');
    const next = element.querySelector('app-next-step-card')!;
    expect(text(next.querySelector('h2'))).toBe('Complete check-in');
    expect(text(next)).toContain('1 of 3 guests ready');
    expect(element.querySelectorAll('[data-variant=primary]')).toHaveLength(1);
    expect(next.querySelector('a[data-variant=primary]')?.getAttribute('href')).toBe(
      '/stay/check-in',
    );
  });

  it('shows the host’s message when changes were requested', async () => {
    const { element } = await render(
      makeStay({
        checkIn: {
          status: 'changes_requested',
          actionRequired: true,
          guestsComplete: 1,
          guestsRequired: 1,
        },
      }),
    );
    expect(text(element.querySelector('app-next-step-card h2'))).toBe('Update your details');
    expect(text(element.querySelector('blockquote'))).toBe('Please add the passport photo.');
  });

  it('shows dates and times as they are at the property', async () => {
    const { element } = await render(makeStay());
    const card = text(element.querySelector('app-stay-card'));
    expect(card).toContain('Sunday 12 July');
    expect(card).toContain('from 14:00');
    expect(card).toContain('by 11:00');
    expect(card).toContain('3 nights');
    expect(card).toContain('2 adults and 1 child');
  });

  it('follows a US guest’s clock and an Albanian guest’s language', async () => {
    expect(text((await render(makeStay(), 'en', 'en-US')).element)).toContain('from 2:00 PM');
    TestBed.resetTestingModule();
    const albanian = text((await render(makeStay(), 'sq')).element);
    expect(albanian).toContain('e diel, 12 korrik');
    expect(albanian).toContain('14:00');
    expect(albanian).toContain('3 netë');
  });

  it('says when access opens once the host is reviewing', async () => {
    const { element } = await render(
      makeStay({
        checkIn: {
          status: 'submitted',
          actionRequired: false,
          guestsComplete: 3,
          guestsRequired: 3,
        },
        access: { state: 'awaiting_approval', availableFrom: '2026-07-12T12:00:00.000Z' },
      }),
    );
    const next = text(element.querySelector('app-next-step-card'));
    expect(next).toContain('Your host is reviewing your details');
    expect(next).toContain('Access opens Sun 12 Jul at 14:00.');
    expect(element.querySelector('app-next-step-card a')).toBeNull();
  });

  it('lists the journey with each state in words', async () => {
    const { element } = await render(makeStay());
    const steps = [...element.querySelectorAll('app-journey-steps li')];
    expect(text(steps[0])).toBe('Online check-in Now');
    expect(steps[0]!.getAttribute('aria-current')).toBe('step');
    expect(text(steps[1])).toBe('Host review Coming up');
  });
});
