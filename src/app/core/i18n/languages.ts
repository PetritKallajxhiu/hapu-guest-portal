import { DEFAULT_LANGUAGE, isLanguageCode, type LanguageCode } from '@hapu/guest-contracts';

/**
 * Interface languages the portal ships a dictionary for. Guests come from
 * everywhere, so this list is wider than the API's `LANGUAGES` (the languages
 * hosts can write content in): the interface can be German while the host's
 * own texts arrive in English. See docs/translation-guide.md to add one.
 */
export const UI_LANGUAGES = ['en', 'sq', 'de', 'fr', 'it', 'es'] as const;
export type UiLanguage = (typeof UI_LANGUAGES)[number];

export const DEFAULT_UI_LANGUAGE: UiLanguage = 'en';

export interface LanguageInfo {
  /** The language's own name, shown in the switcher whatever the current language. */
  readonly name: string;
  /** Locale for dates and numbers when the browser does not suggest a regional variant. */
  readonly locale: string;
  readonly dir: 'ltr' | 'rtl';
  /**
   * Clock to use when the locale's default does not match everyday usage
   * (CLDR gives Albanian a 12-hour clock, while timetables, check-in times and
   * door schedules in Albania and Kosovo are written 14:00).
   */
  readonly hourCycle?: 'h12' | 'h23';
}

export const LANGUAGE_INFO: Readonly<Record<UiLanguage, LanguageInfo>> = {
  en: { name: 'English', locale: 'en-GB', dir: 'ltr' },
  sq: { name: 'Shqip', locale: 'sq-AL', dir: 'ltr', hourCycle: 'h23' },
  de: { name: 'Deutsch', locale: 'de-DE', dir: 'ltr' },
  fr: { name: 'Français', locale: 'fr-FR', dir: 'ltr' },
  it: { name: 'Italiano', locale: 'it-IT', dir: 'ltr' },
  es: { name: 'Español', locale: 'es-ES', dir: 'ltr' },
};

export function isUiLanguage(value: unknown): value is UiLanguage {
  return typeof value === 'string' && (UI_LANGUAGES as readonly string[]).includes(value);
}

/**
 * Language to ask the API for (host content, emails, unlock guidance). The
 * interface language when the API supports it, else the API default. When the
 * API contracts gain a language, the portal starts sending it automatically.
 */
export function toApiLanguage(language: UiLanguage): LanguageCode {
  return isLanguageCode(language) ? language : DEFAULT_LANGUAGE;
}

const STORAGE_KEY = 'hapu-guest:language';

function baseLanguage(tag: string): string {
  return tag.toLowerCase().split(/[-_]/)[0] ?? '';
}

/**
 * The interface language: the saved choice, else the first browser language
 * the portal supports, else English.
 */
export function pickLanguage(saved: string | null, preferred: readonly string[]): UiLanguage {
  if (isUiLanguage(saved)) return saved;
  for (const tag of preferred) {
    const base = baseLanguage(tag);
    if (isUiLanguage(base)) return base;
  }
  return DEFAULT_UI_LANGUAGE;
}

/**
 * Locale for formatting: the browser's own regional variant of the interface
 * language when it has one (so a guest from Mexico reading Spanish sees es-MX
 * conventions, and one from the US reading English sees a 12-hour clock),
 * else the language's default locale.
 */
export function resolveLocale(language: UiLanguage, preferred: readonly string[]): string {
  for (const tag of preferred) {
    if (baseLanguage(tag) !== language) continue;
    try {
      const [canonical] = Intl.getCanonicalLocales(tag);
      if (canonical && canonical.includes('-')) return canonical;
    } catch {
      // Malformed tag from the browser: ignore it.
    }
  }
  return LANGUAGE_INFO[language].locale;
}

function readSavedLanguage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode, blocked site data).
    return null;
  }
}

function browserLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return [];
  if (navigator.languages?.length) return navigator.languages;
  return navigator.language ? [navigator.language] : [];
}

/**
 * Saves the interface language. This is the only value the portal keeps in
 * browser storage: never tokens or personal data.
 */
export function saveLanguage(language: UiLanguage): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Without storage the choice lasts for this page only.
  }
}

/** Language and locale of this page load, read once; switching reloads the page. */
export const PAGE_LANGUAGE: UiLanguage = pickLanguage(readSavedLanguage(), browserLanguages());
export const PAGE_LOCALE: string = resolveLocale(PAGE_LANGUAGE, browserLanguages());
