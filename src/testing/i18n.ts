import type { Provider } from '@angular/core';
import { DE } from '../app/core/i18n/de';
import { EN } from '../app/core/i18n/en';
import { ES } from '../app/core/i18n/es';
import { FR } from '../app/core/i18n/fr';
import { DICTIONARY, type Dictionary, UI_LANGUAGE, UI_LOCALE } from '../app/core/i18n/i18n';
import { IT } from '../app/core/i18n/it';
import { LANGUAGE_INFO, type UiLanguage } from '../app/core/i18n/languages';
import { SQ } from '../app/core/i18n/sq';

/** Every dictionary, statically, for tests (the app loads one lazily). */
export const DICTIONARIES: Readonly<Record<UiLanguage, Dictionary>> = {
  en: EN,
  sq: SQ,
  de: DE,
  fr: FR,
  it: IT,
  es: ES,
};

/** Interface language, locale and dictionary for a test, English (en-GB) by default. */
export function provideTestI18n(language: UiLanguage = 'en', locale?: string): Provider[] {
  return [
    { provide: DICTIONARY, useValue: DICTIONARIES[language] },
    { provide: UI_LANGUAGE, useValue: language },
    { provide: UI_LOCALE, useValue: locale ?? LANGUAGE_INFO[language].locale },
  ];
}
