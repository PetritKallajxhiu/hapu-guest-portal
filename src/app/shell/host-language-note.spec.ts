import { TestBed } from '@angular/core/testing';
import type { UiLanguage } from '../core/i18n/languages';
import { GuestSessionState } from '../core/session/session-state';
import { provideAppIcons } from '../ui/icons';
import { makeSession, settle, text } from '../../testing/fixtures';
import { provideTestI18n } from '../../testing/i18n';
import { HostLanguageNote } from './host-language-note';

async function render(
  ui: UiLanguage,
  session: Parameters<typeof makeSession>[0],
  language?: string,
) {
  TestBed.configureTestingModule({ providers: [provideTestI18n(ui), provideAppIcons()] });
  TestBed.inject(GuestSessionState).refresh(makeSession(session));
  const fixture = TestBed.createComponent(HostLanguageNote);
  if (language !== undefined) fixture.componentRef.setInput('language', language);
  await settle(fixture);
  return text(fixture.nativeElement as HTMLElement);
}

describe('HostLanguageNote', () => {
  it('says which language host texts are in when the interface is in another one', async () => {
    // German is an interface language only: the session (and host content) is English.
    expect(await render('de', { language: 'en', availableLanguages: ['en', 'sq'] })).toBe(
      'Ihr Gastgeber hat dies auf Englisch verfasst.',
    );
  });

  it('names the fallback language when the host did not write in the guest’s', async () => {
    expect(await render('sq', { language: 'sq', availableLanguages: ['en'] })).toBe(
      'Mikpritësi e ka shkruar këtë në anglisht.',
    );
  });

  it('stays silent when the texts are in the interface language', async () => {
    expect(await render('en', { language: 'en', availableLanguages: ['en'] })).toBe('');
  });

  it('can describe texts in the session language instead of the host’s', async () => {
    expect(await render('fr', { language: 'en', availableLanguages: ['sq'] }, 'en')).toBe(
      'Votre hôte a rédigé ce texte en anglais.',
    );
  });
});
