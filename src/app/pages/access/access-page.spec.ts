import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { GuestAccess } from '@hapu/guest-contracts';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { StayContext } from '../../core/stay/stay-context';
import { provideAppIcons } from '../../ui/icons';
import { makeAccess, makeDoor, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { AccessPage } from './access-page';

const LOCKED = makeAccess({
  verification: { required: true, verified: false, destination: 'a•••@example.com' },
});
const VERIFIED = makeAccess({
  verification: { required: true, verified: true, destination: 'a•••@example.com' },
});

async function render(access: () => Promise<GuestAccess>) {
  const api = {
    access: vi.fn(access),
    sendVerificationCode: vi.fn().mockResolvedValue({
      destination: 'a•••@example.com',
      resendAvailableAt: new Date(Date.now() + 30_000).toISOString(),
    }),
    confirmVerification: vi.fn().mockResolvedValue(VERIFIED),
    unlock: vi.fn(),
    command: vi.fn(),
    revealPin: vi.fn(),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
    ],
  });
  TestBed.inject(StayContext).stay.set(makeStay());
  const fixture = TestBed.createComponent(AccessPage);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    [...element.querySelectorAll('button')].find((b) => text(b).startsWith(label)) ?? null;
  return { fixture, element, api, button };
}

describe('AccessPage', () => {
  it('lists the doors with the access window in the property’s time', async () => {
    const { element } = await render(() => Promise.resolve(makeAccess()));
    expect(text(element.querySelector('h1'))).toBe('Access');
    expect(text(element)).toContain('Access from Sun 12 Jul, 14:00 until Wed 15 Jul, 11:00.');
    expect(element.querySelectorAll('app-door-card')).toHaveLength(1);
  });

  it('asks for the emailed code before any door opens, then lets the guest in', async () => {
    const { fixture, element, api, button } = await render(() => Promise.resolve(LOCKED));
    expect(button('Open')).toBeNull();
    expect(text(element)).toContain('We will send it to a•••@example.com.');

    button('Email me a code')!.click();
    await settle(fixture);
    expect(api.sendVerificationCode).toHaveBeenCalledOnce();
    const input = element.querySelector<HTMLInputElement>('input[autocomplete=one-time-code]')!;
    expect(document.activeElement).toBe(input);
    expect(text(element)).toContain('You can ask for a new code in 0:');

    input.value = '123 456';
    input.dispatchEvent(new Event('input'));
    element.querySelector('app-verification-card form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
    expect(api.confirmVerification).toHaveBeenCalledWith({ code: '123456' });
    expect(element.querySelector('app-verification-card')).toBeNull();
    expect(document.activeElement?.id).toBe('access-verified');
    expect(text(element.querySelector('#access-verified'))).toBe(
      'Thank you. You can now open your doors.',
    );
    expect(button('Open')).not.toBeNull();
  });

  it('asks for the emailed code at a stay without doors, which opens the guide’s private parts', async () => {
    const doorless = (verified: boolean) =>
      makeAccess({
        accessPoints: [],
        verification: { required: true, verified, destination: 'a•••@example.com' },
      });
    const { fixture, element, api, button } = await render(() => Promise.resolve(doorless(false)));
    api.confirmVerification.mockResolvedValue(doorless(true));
    const card = element.querySelector('app-verification-card');
    expect(card).not.toBeNull();
    expect(text(card)).toContain('To keep your arrival details safe');
    // The way to the arrival guide stays.
    expect(text(element.querySelector('h2:not(#verification-heading)'))).toBe(
      'No doors to open from your phone',
    );

    button('Email me a code')!.click();
    await settle(fixture);
    const input = element.querySelector<HTMLInputElement>('input[autocomplete=one-time-code]')!;
    input.value = '123456';
    input.dispatchEvent(new Event('input'));
    element.querySelector('app-verification-card form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
    expect(api.confirmVerification).toHaveBeenCalledWith({ code: '123456' });
    expect(element.querySelector('app-verification-card')).toBeNull();
    expect(text(element.querySelector('#access-verified'))).toBe(
      'Thank you. The guide now shows everything your host shared.',
    );
  });

  it('marks a wrong code on the field, in words', async () => {
    const { fixture, element, api, button } = await render(() => Promise.resolve(LOCKED));
    api.confirmVerification.mockRejectedValue(new ApiError(422, 'verification_invalid', 'nope'));
    button('Email me a code')!.click();
    await settle(fixture);
    const input = element.querySelector<HTMLInputElement>('input[autocomplete=one-time-code]')!;
    input.value = '000000';
    input.dispatchEvent(new Event('input'));
    element.querySelector('app-verification-card form')!.dispatchEvent(new Event('submit'));
    await settle(fixture);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(text(element)).toContain('That code is not right or has expired.');
  });

  it('tells the guest to ask for a new link once the link has used up its wrong codes', async () => {
    const { fixture, element, api, button } = await render(() => Promise.resolve(LOCKED));
    const locked = new ApiError(429, 'verification_locked', 'Ask your host for a new link.');
    expect(locked.transient).toBe(false);
    api.sendVerificationCode.mockRejectedValue(locked);
    button('Email me a code')!.click();
    await settle(fixture);
    expect(text(element)).toContain(
      'Too many wrong codes were entered with this link. Ask your host to send you a new link.',
    );
    expect(text(element)).not.toContain('Wait a minute');
  });

  it('reloads the doors when an unlock shows they changed', async () => {
    let calls = 0;
    const { fixture, api, button } = await render(() =>
      Promise.resolve(
        ++calls === 1
          ? makeAccess()
          : makeAccess({ accessPoints: [makeDoor({ state: 'device_offline' })] }),
      ),
    );
    api.unlock.mockRejectedValue(new ApiError(409, 'device_offline', 'offline'));
    button('Open')!.click();
    await settle(fixture);
    await settle(fixture);
    expect(api.access).toHaveBeenCalledTimes(2);
    expect(button('Open')).toBeNull();
  });

  it('explains an empty list and points to the arrival guide', async () => {
    const { element } = await render(() => Promise.resolve(makeAccess({ accessPoints: [] })));
    expect(text(element.querySelector('h2'))).toBe('No doors to open from your phone');
    expect(element.querySelector('a[data-variant=primary]')?.getAttribute('href')).toBe(
      '/stay/guide#guide-arrival',
    );
  });

  it('offers a retry when the doors cannot load', async () => {
    let attempt = 0;
    const { fixture, element, api } = await render(() =>
      ++attempt === 1
        ? Promise.reject(new ApiError(503, 'internal_error', 'down'))
        : Promise.resolve(makeAccess()),
    );
    expect(text(element.querySelector('[role=alert]'))).toContain(
      'Something went wrong on our side.',
    );
    element.querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    await settle(fixture);
    expect(api.access).toHaveBeenCalledTimes(2);
    expect(element.querySelectorAll('app-door-card')).toHaveLength(1);
  });
});
