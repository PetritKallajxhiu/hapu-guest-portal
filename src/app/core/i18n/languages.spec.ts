import { pickLanguage, resolveLocale, toApiLanguage, UI_LANGUAGES } from './languages';

describe('pickLanguage', () => {
  it('prefers the saved choice', () => {
    expect(pickLanguage('de', ['sq-AL', 'en'])).toBe('de');
  });

  it('ignores a saved value that is not an interface language', () => {
    expect(pickLanguage('xx', ['fr-CA'])).toBe('fr');
  });

  it('takes the first browser language the portal supports, matching on the base language', () => {
    expect(pickLanguage(null, ['pl-PL', 'it-CH', 'en-US'])).toBe('it');
    expect(pickLanguage(null, ['ES_mx'])).toBe('es');
  });

  it('falls back to English', () => {
    expect(pickLanguage(null, ['ja-JP', 'ko'])).toBe('en');
    expect(pickLanguage(null, [])).toBe('en');
  });
});

describe('resolveLocale', () => {
  it('uses the browser’s regional variant of the interface language', () => {
    expect(resolveLocale('es', ['es-MX', 'en'])).toBe('es-MX');
    expect(resolveLocale('en', ['de-DE', 'en-US'])).toBe('en-US');
    expect(resolveLocale('sq', ['sq-XK'])).toBe('sq-XK');
  });

  it('uses the language default without a regional variant or with a malformed tag', () => {
    expect(resolveLocale('de', ['de'])).toBe('de-DE');
    expect(resolveLocale('fr', ['fr-not a tag'])).toBe('fr-FR');
    expect(resolveLocale('it', ['en-GB'])).toBe('it-IT');
  });
});

describe('toApiLanguage', () => {
  it('asks the API for the interface language when hosts can write in it, else English', () => {
    expect(toApiLanguage('sq')).toBe('sq');
    expect(toApiLanguage('en')).toBe('en');
    expect(toApiLanguage('de')).toBe('en');
  });

  it('covers every interface language', () => {
    for (const language of UI_LANGUAGES) expect(['en', 'sq']).toContain(toApiLanguage(language));
  });
});
