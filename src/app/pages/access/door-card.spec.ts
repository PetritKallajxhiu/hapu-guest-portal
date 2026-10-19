import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GUEST_ACCESS_STATES, type GuestAccessPoint } from '@hapu/guest-contracts';
import { ApiError } from '../../core/api/api';
import { GuestApi } from '../../core/api/guest-api';
import { GuestSessionState } from '../../core/session/session-state';
import { provideAppIcons } from '../../ui/icons';
import { makeDoor, makeSession, makeStay, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { DoorCard } from './door-card';

async function render(
  door: GuestAccessPoint,
  verificationPending = false,
  setUp: () => void = () => undefined,
) {
  const api = { unlock: vi.fn(), command: vi.fn(), revealPin: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n('en'),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
    ],
  });
  setUp();
  const fixture = TestBed.createComponent(DoorCard);
  fixture.componentRef.setInput('door', door);
  fixture.componentRef.setInput('stay', makeStay());
  fixture.componentRef.setInput('verificationPending', verificationPending);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const openButton = () =>
    [...element.querySelectorAll('button')].find((b) => text(b).startsWith('Open')) ?? null;
  return { fixture, element, api, openButton };
}

describe('DoorCard', () => {
  it('names the door, its kind and its state in words', async () => {
    const { element } = await render(makeDoor());
    expect(text(element.querySelector('h2'))).toBe('Main entrance');
    expect(text(element)).toContain('Building entrance');
    expect(text(element.querySelector('app-badge'))).toBe('Ready');
  });

  it('has a label and text for every access state', async () => {
    for (const state of GUEST_ACCESS_STATES) {
      TestBed.resetTestingModule();
      const { element } = await render(makeDoor({ state }));
      const badge = text(element.querySelector('app-badge'));
      expect(badge).not.toMatch(/^access\./);
      expect(text(element)).not.toMatch(/access\.states/);
    }
  });

  it('offers Open only for an available remote-unlock door once verified', async () => {
    expect((await render(makeDoor())).openButton()).not.toBeNull();
    TestBed.resetTestingModule();
    const pending = await render(makeDoor(), true);
    expect(pending.openButton()).toBeNull();
    expect(text(pending.element)).toContain('Confirm the code from your email above');
    for (const state of GUEST_ACCESS_STATES.filter((s) => s !== 'available')) {
      TestBed.resetTestingModule();
      expect((await render(makeDoor({ state }))).openButton()).toBeNull();
    }
  });

  it('tells a guest at a key-box door to confirm the emailed code before the instructions appear', async () => {
    const keyBox = makeDoor({ method: 'manual', instructions: '' });
    const pending = await render(keyBox, true);
    expect(text(pending.element)).toContain(
      'Confirm the code from your email above to see how to get in through this door.',
    );
    expect(text(pending.element)).not.toContain('Follow your host’s instructions for this door.');
    TestBed.resetTestingModule();
    const verified = await render(makeDoor({ method: 'manual', instructions: 'Key box: 2468' }));
    expect(text(verified.element)).toContain('Follow your host’s instructions for this door.');
    expect(text(verified.element)).toContain('Key box: 2468');
  });

  it('includes the door name in the button’s accessible name', async () => {
    const { openButton } = await render(makeDoor());
    expect(text(openButton())).toBe('Open Main entrance');
  });

  it('says when a door opens, in the property’s time zone', async () => {
    const { element } = await render(
      makeDoor({ state: 'not_yet_available', availableFrom: '2026-07-12T12:00:00.000Z' }),
    );
    expect(text(element)).toContain('Opens Sun 12 Jul at 14:00');
  });

  it('announces a confirmed unlock', async () => {
    const { fixture, element, api, openButton } = await render(makeDoor());
    api.unlock.mockResolvedValue({
      commandId: 'c1',
      outcome: 'succeeded',
      message: '',
      simulated: false,
      retryAfter: null,
    });
    openButton()!.click();
    await settle(fixture);
    expect(text(element.querySelector('[aria-live]'))).toBe('Door unlocked. Push the door now.');
  });

  it('never claims success for an unconfirmed command, and says what to try', async () => {
    const { fixture, element, api, openButton } = await render(makeDoor());
    api.unlock.mockRejectedValue(new ApiError(0, 'internal_error', 'timeout'));
    openButton()!.click();
    await settle(fixture);
    const outcome = text(element.querySelector('[aria-live]'));
    expect(outcome).toContain('could not confirm it. Try the door.');
    expect(outcome).not.toContain('unlocked');
  });

  it('labels a simulated door and its outcome as a demonstration', async () => {
    const { fixture, element, api, openButton } = await render(makeDoor({ simulated: true }));
    expect(text(element)).toContain('Demonstration');
    api.unlock.mockResolvedValue({
      commandId: 'c1',
      outcome: 'succeeded',
      message: '',
      simulated: true,
      retryAfter: null,
    });
    openButton()!.click();
    await settle(fixture);
    expect(text(element.querySelector('[aria-live]'))).toContain(
      'Demonstration: no real door was opened.',
    );
  });

  it('reveals a PIN on request, spelled out digit by digit for screen readers', async () => {
    const { fixture, element, api } = await render(makeDoor({ method: 'pin', pinAvailable: true }));
    expect(text(element)).not.toContain('4819');
    api.revealPin.mockResolvedValue({
      accessPointId: 'door-1',
      pin: '481920',
      validFrom: '2026-07-12T12:00:00.000Z',
      validUntil: '2026-07-15T09:00:00.000Z',
      instructions: 'Type the code, then press ✓',
      simulated: false,
    });
    [...element.querySelectorAll('button')].find((b) => text(b).startsWith('Show code'))!.click();
    await settle(fixture);
    expect(text(element.querySelector('.door-pin'))).toBe('481920');
    expect(element.querySelector('.door-pin')?.getAttribute('aria-hidden')).toBe('true');
    expect(text(element)).toContain('Door code: 4 8 1 9 2 0');
    expect(text(element)).toContain('Valid until Wed 15 Jul, 11:00.');
  });

  it('moves focus to a revealed code and back to the button when it is hidden', async () => {
    const { fixture, element, api } = await render(makeDoor({ method: 'pin', pinAvailable: true }));
    api.revealPin.mockResolvedValue({
      accessPointId: 'door-1',
      pin: '0000',
      validFrom: '2026-07-12T12:00:00.000Z',
      validUntil: '2026-07-15T09:00:00.000Z',
      instructions: '',
      simulated: false,
    });
    const button = (label: string) =>
      [...element.querySelectorAll('button')].find((b) => text(b).startsWith(label))!;
    button('Show code').click();
    await settle(fixture);
    expect(document.activeElement?.id).toBe('door-0-pin');
    button('Hide code').click();
    await settle(fixture);
    expect(document.activeElement).toBe(button('Show code'));
  });

  it('asks the page to reload the doors when a refusal shows the door has changed', async () => {
    const { fixture, element, api, openButton } = await render(makeDoor());
    const outdated = vi.fn();
    fixture.componentRef.instance.outdated.subscribe(outdated);
    api.unlock.mockRejectedValueOnce(new ApiError(403, 'verification_required', 'step-up'));
    openButton()!.click();
    await settle(fixture);
    expect(text(element.querySelector('[aria-live]'))).toContain(
      'Confirm the code from your email',
    );
    expect(outdated).toHaveBeenCalledOnce();

    api.unlock.mockRejectedValueOnce(new ApiError(429, 'unlock_rate_limited', 'slow down'));
    openButton()!.click();
    await settle(fixture);
    expect(outdated).toHaveBeenCalledOnce();
  });

  it('always offers “Door didn’t open?” with the host’s number and the emergency number', async () => {
    const { element } = await render(makeDoor({ state: 'device_offline' }));
    const help = element.querySelector('details');
    expect(text(help?.querySelector('summary'))).toBe('Door didn’t open?');
    expect(text(help)).toContain('Push firmly after the click.');
    const links = [...(help?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href'));
    expect(links).toContain('tel:+355690000001');
    expect(links).toContain('tel:112');
  });

  it('marks the host’s instructions with the language they are written in', async () => {
    // The host wrote only in Albanian, so the API falls back to it for an English session.
    const { element } = await render(makeDoor(), false, () =>
      TestBed.inject(GuestSessionState).establish(
        makeSession({ language: 'en', availableLanguages: ['sq'] }),
      ),
    );
    const instructions = [...element.querySelectorAll('p')].find((p) =>
      text(p).startsWith('The entrance is'),
    );
    expect(instructions?.getAttribute('lang')).toBe('sq');
  });
});
