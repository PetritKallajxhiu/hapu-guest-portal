import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { GuestStay } from '@hapu/guest-contracts';
import { ApiError } from '../core/api/api';
import { GuestApi } from '../core/api/guest-api';
import { GuestSessionState } from '../core/session/session-state';
import { StayContext } from '../core/stay/stay-context';
import { provideAppIcons } from '../ui/icons';
import { makeSession, makeStay, settle, text } from '../../testing/fixtures';
import { provideTestI18n } from '../../testing/i18n';
import { StayShell } from './stay-shell';

@Component({ selector: 'app-test-page', template: '<h1>Page</h1>' })
class TestPage {}

async function render(stay: () => Promise<GuestStay>, language: 'en' | 'sq' = 'en') {
  const api = {
    stay: vi.fn(stay),
    session: vi.fn().mockResolvedValue(makeSession({ language: language === 'sq' ? 'sq' : 'en' })),
    updatePreferences: vi.fn(),
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n(language),
      provideAppIcons(),
      provideRouter([
        { path: 'stay', component: StayShell, children: [{ path: '', component: TestPage }] },
      ]),
      { provide: GuestApi, useValue: api },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl('/stay', StayShell);
  const fixture = harness.fixture;
  await settle(fixture);
  return { fixture, element: fixture.nativeElement as HTMLElement, api };
}

describe('StayShell', () => {
  it('has a skip link, a main landmark and one labelled navigation', async () => {
    const { element } = await render(() => Promise.resolve(makeStay()));
    expect(element.querySelector('.ui-skip-link')).not.toBeNull();
    expect(element.querySelectorAll('main#main')).toHaveLength(1);
    const navs = element.querySelectorAll('nav');
    expect(navs).toHaveLength(1);
    expect(navs[0]!.getAttribute('aria-label')).toBe('Main');
    expect([...navs[0]!.querySelectorAll('a')].map((a) => text(a))).toEqual([
      'Home',
      'Check-in (action needed)',
      'Access',
      'Guide',
      'Help',
    ]);
  });

  it('shows the demonstration banner when any door is simulated', async () => {
    const { element } = await render(() => Promise.resolve(makeStay({ simulatedAccess: true })));
    expect(text(element)).toContain(
      'Demonstration These doors are simulated and no real lock is controlled.',
    );
  });

  it('does not show the banner for real doors', async () => {
    const { element } = await render(() => Promise.resolve(makeStay()));
    expect(text(element)).not.toContain('Demonstration');
  });

  it('replaces everything with one clear message when the session is over', async () => {
    const { fixture, element } = await render(() => Promise.resolve(makeStay()));
    TestBed.inject(GuestSessionState).report('session_ended');
    await settle(fixture);
    expect(text(element.querySelector('h1'))).toBe('Your session has ended');
    expect(element.querySelector('nav')).toBeNull();
    expect(text(element)).toContain('Open the link from your host again to continue.');
    // Focus follows to the message, and the stay (names, address) leaves memory.
    expect(document.activeElement).toBe(element.querySelector('h1'));
    expect(TestBed.inject(Title).getTitle()).toBe('Your session has ended · Hapu');
    expect(TestBed.inject(StayContext).stay.value()).toBeNull();
  });

  it('shows no sections to a visitor before the stay is known', async () => {
    const { element } = await render(() => new Promise(() => undefined));
    expect(element.querySelector('nav')).toBeNull();
    expect(text(element.querySelector('[role=status]'))).toBe('Loading…');
  });

  it('offers a retry when the stay cannot load', async () => {
    let attempt = 0;
    const { fixture, element, api } = await render(() =>
      ++attempt === 1
        ? Promise.reject(new ApiError(0, 'internal_error', 'offline'))
        : Promise.resolve(makeStay()),
    );
    expect(text(element.querySelector('[role=alert]'))).toContain('We could not connect.');
    element.querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    await settle(fixture);
    expect(api.stay).toHaveBeenCalledTimes(2);
    expect(text(element.querySelector('main h1'))).toBe('Page');
  });

  it('lists every language in its own name and language', async () => {
    const { element } = await render(() => Promise.resolve(makeStay()), 'sq');
    const options = [...element.querySelectorAll('select option')];
    expect(options.map((o) => `${o.getAttribute('lang')}:${text(o)}`)).toEqual([
      'en:English',
      'sq:Shqip',
      'de:Deutsch',
      'fr:Français',
      'it:Italiano',
      'es:Español',
    ]);
    expect(element.querySelector<HTMLSelectElement>('select')!.value).toBe('sq');
    expect(text(element.querySelector('label[for]'))).toBe('Gjuha');
  });

  it('aligns the session language with the interface before showing host texts', async () => {
    const api = {
      stay: vi.fn().mockResolvedValue(makeStay()),
      session: vi.fn().mockResolvedValue(makeSession({ language: 'en' })),
      updatePreferences: vi.fn().mockResolvedValue(makeSession({ language: 'sq' })),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestI18n('sq'),
        provideAppIcons(),
        provideRouter([]),
        { provide: GuestApi, useValue: api },
      ],
    });
    const fixture = TestBed.createComponent(StayShell);
    await settle(fixture);
    expect(api.updatePreferences).toHaveBeenCalledWith({ language: 'sq' });
    expect(api.stay).toHaveBeenCalledTimes(2);
  });
});
