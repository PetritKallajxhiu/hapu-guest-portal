import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTestI18n } from '../../../testing/i18n';
import { I18n, interpolate } from './i18n';

function setup(language: 'en' | 'sq' | 'de' = 'en') {
  const reload = vi.fn();
  const root = { lang: '', dir: '' };
  TestBed.configureTestingModule({
    providers: [
      provideTestI18n(language),
      {
        provide: DOCUMENT,
        useValue: { documentElement: root, defaultView: { location: { reload } } },
      },
    ],
  });
  return { i18n: TestBed.inject(I18n), reload, root };
}

afterEach(() => {
  try {
    localStorage.clear();
  } catch {
    // Storage unavailable: nothing to clean.
  }
});

describe('I18n', () => {
  it('sets the page language and direction', () => {
    const { root } = setup('sq');
    expect(root).toEqual({ lang: 'sq', dir: 'ltr' });
  });

  it('asks the API for a language hosts can write in, keeping the interface language', () => {
    expect(setup('de').i18n.apiLanguage).toBe('en');
    TestBed.resetTestingModule();
    expect(setup('sq').i18n.apiLanguage).toBe('sq');
  });

  it('chooses plural forms with the language’s own rules', () => {
    const { i18n } = setup('en');
    expect(i18n.plural('common.counts.nights', 1)).toBe('1 night');
    expect(i18n.plural('common.counts.nights', 1200)).toBe('1,200 nights');
  });

  it('inserts values as text and leaves unknown placeholders visible', () => {
    expect(interpolate('Call {number}', { number: '<b>112</b>' })).toBe('Call <b>112</b>');
    expect(interpolate('Hello {name}', {})).toBe('Hello {name}');
  });

  it('saves a new language and reloads, keeping only the language in storage', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { i18n, reload } = setup('en');
    i18n.use('sq');
    expect(setItem).toHaveBeenCalledExactlyOnceWith('hapu-guest:language', 'sq');
    expect(reload).toHaveBeenCalledOnce();
    setItem.mockRestore();
  });

  it('can defer the reload, so a guest link waiting for a retry is not lost', () => {
    const { i18n, reload } = setup('en');
    i18n.use('de', { reload: false });
    expect(reload).not.toHaveBeenCalled();
    expect(i18n.selected()).toBe('de');
    expect(i18n.language).toBe('en');
  });
});
