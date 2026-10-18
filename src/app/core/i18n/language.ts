import { DEFAULT_LANGUAGE, isLanguageCode, type LanguageCode } from '@hapu/guest-contracts';

const STORAGE_KEY = 'hapu-guest:language';

/** BCP 47 locale used for dates and numbers in each interface language. */
export const LOCALES: Readonly<Record<LanguageCode, string>> = {
  en: 'en-GB',
  sq: 'sq-AL',
};

/**
 * The interface language for this page load: the saved choice, else the
 * browser's preference when it is a supported language, else English.
 * The language is fixed for the lifetime of the page; switching reloads.
 */
export function initialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguageCode(saved)) return saved;
  } catch {
    // Storage can be unavailable (private mode); fall back to the browser.
  }
  const preferred = typeof navigator === 'undefined' ? [] : (navigator.languages ?? []);
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0];
    if (isLanguageCode(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

export function saveLanguage(language: LanguageCode): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Without storage the choice lasts for this page only.
  }
}

/** Language of this page load, read once. */
export const PAGE_LANGUAGE: LanguageCode = initialLanguage();
export const PAGE_LOCALE: string = LOCALES[PAGE_LANGUAGE];
