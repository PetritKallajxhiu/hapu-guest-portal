import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { GuestConcierge } from '@hapu/guest-contracts';
import { GuestApi } from '../../core/api/guest-api';
import type { UiLanguage } from '../../core/i18n/languages';
import { GuestSessionState } from '../../core/session/session-state';
import { provideAppIcons } from '../../ui/icons';
import { makeSession, settle, text } from '../../../testing/fixtures';
import { provideTestI18n } from '../../../testing/i18n';
import { GuidePage } from './guide-page';

function makeConcierge(overrides: Partial<GuestConcierge> = {}): GuestConcierge {
  return {
    welcome: 'Welcome to Villa Demo!\nMake yourself at home.',
    sections: [
      {
        key: 'house_rules',
        title: '',
        body: 'No parties.\n<script>alert(1)</script> is shown as text.',
      },
    ],
    wifi: { network: 'VillaDemo', password: 'demo-pass-123', notes: '' },
    recommendations: [
      {
        id: 'r1',
        name: 'Demo Café',
        category: 'food',
        description: 'Coffee and pastries.',
        address: 'Demo Street 1',
        url: 'javascript:alert(1)',
        location: { lat: 41.3275, lng: 19.8187 },
      },
    ],
    hiddenUntilApproval: ['arrival'],
    ...overrides,
  };
}

async function render(concierge: GuestConcierge, language: UiLanguage = 'en') {
  const api = { concierge: vi.fn().mockResolvedValue(concierge) };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n(language),
      provideAppIcons(),
      provideRouter([]),
      { provide: GuestApi, useValue: api },
    ],
  });
  TestBed.inject(GuestSessionState).refresh(
    makeSession({ language: 'en', availableLanguages: ['en'] }),
  );
  const fixture = TestBed.createComponent(GuidePage);
  await settle(fixture);
  return fixture.nativeElement as HTMLElement;
}

describe('GuidePage', () => {
  it('renders host texts as plain text with their line breaks, never as HTML', async () => {
    const element = await render(makeConcierge());
    const rules = element.querySelector('#guide-house_rules')!;
    expect(text(rules.querySelector('h2'))).toBe('House rules');
    expect(rules.querySelector('script')).toBeNull();
    expect(rules.textContent).toContain('<script>alert(1)</script> is shown as text.');
    expect(rules.querySelector('p')?.classList).toContain('whitespace-pre-line');
  });

  it('offers the Wi-Fi name and password with copy buttons', async () => {
    const element = await render(makeConcierge());
    const wifi = element.querySelector('#guide-wifi')!;
    const values = [...wifi.querySelectorAll('input')].map((input) => input.value);
    expect(values).toEqual(['VillaDemo', 'demo-pass-123']);
    expect([...wifi.querySelectorAll('button')].map((b) => text(b))).toEqual([
      'Copy Network',
      'Copy Password',
    ]);
  });

  it('links recommendations only to safe addresses', async () => {
    const element = await render(makeConcierge());
    const place = element.querySelector('#guide-recommendations li')!;
    const hrefs = [...place.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['https://www.google.com/maps/search/?api=1&query=41.327500,19.818700']);
    expect(place.querySelector('a')?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('says what appears after approval', async () => {
    const element = await render(makeConcierge());
    expect(text(element)).toContain(
      'More appears here once your host approves your check-in: Arrival.',
    );
  });

  it('says why private sections are withheld when it is not the approval', async () => {
    const unverified = await render(makeConcierge({ hiddenReason: 'verification' }));
    expect(text(unverified)).toContain(
      'More appears here once you confirm the code from your email on the Access page: Arrival.',
    );
    // The Access page takes the code whether or not the stay has doors.
    const confirm = unverified.querySelector('app-callout a');
    expect(text(confirm)).toBe('Confirm the code');
    expect(confirm?.getAttribute('href')).toBe('/stay/access');
    TestBed.resetTestingModule();
    const unavailable = await render(makeConcierge({ hiddenReason: 'unavailable' }));
    expect(text(unavailable)).toContain(
      'These could not be loaded just now: Arrival. Try again in a moment.',
    );
    expect(text(unavailable.querySelector('app-callout button'))).toBe('Try again');
    TestBed.resetTestingModule();
    const ended = await render(makeConcierge({ hiddenReason: 'access_ended' }), 'sq');
    expect(text(ended)).toContain(
      'Hyrja juaj në dyer ka përfunduar, ndaj këto nuk shfaqen më: Mbërritja.',
    );
  });

  it('still renders the guide for a reason this build does not know yet', async () => {
    // An API released ahead of the portal may send a reason added after this build.
    const later = makeConcierge({
      hiddenReason: 'stay_paused' as unknown as GuestConcierge['hiddenReason'],
    });
    const element = await render(later);
    expect(text(element)).toContain('These are not shown at the moment: Arrival.');
    expect(element.querySelector('#guide-recommendations')).not.toBeNull();
    TestBed.resetTestingModule();
    expect(text(await render(later, 'sq'))).toContain('Këto nuk shfaqen për momentin: Mbërritja.');
  });

  it('tells a guest reading German that the host wrote in English', async () => {
    const element = await render(makeConcierge(), 'de');
    expect(text(element)).toContain('Ihr Gastgeber hat dies auf Englisch verfasst.');
    expect(element.querySelector('#guide-house_rules p')?.getAttribute('lang')).toBe('en');
  });

  it('explains an empty guide', async () => {
    const element = await render(
      makeConcierge({
        welcome: '',
        sections: [],
        wifi: null,
        recommendations: [],
        hiddenUntilApproval: [],
      }),
    );
    expect(text(element.querySelector('h2'))).toBe('No guide yet');
  });
});
