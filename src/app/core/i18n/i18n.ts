import { DOCUMENT } from '@angular/common';
import {
  inject,
  InjectionToken,
  Pipe,
  type PipeTransform,
  type Provider,
  Service,
  signal,
} from '@angular/core';
import { type LocaleFallback, localeFallback } from '../format/locale-fallback';
import { type CountryOption, countryOptions, type RegionNames, regionNames } from './countries';
import type { EN } from './en';
import {
  LANGUAGE_INFO,
  PAGE_LANGUAGE,
  PAGE_LOCALE,
  saveLanguage,
  toApiLanguage,
  type UiLanguage,
} from './languages';
import type { PathsOf, PluralBaseOf, Translations } from './translations';

export type Dictionary = Translations<typeof EN>;
export type TranslationKey = PathsOf<typeof EN>;
export type PluralKey = PluralBaseOf<TranslationKey>;
export type TranslationParams = Readonly<Record<string, string | number>>;

/** The dictionary of the page language, loaded before bootstrap (see main.ts). */
export const DICTIONARY = new InjectionToken<Dictionary>('DICTIONARY');

/** Interface language of this page load. Tests override it. */
export const UI_LANGUAGE = new InjectionToken<UiLanguage>('UI_LANGUAGE', {
  factory: () => PAGE_LANGUAGE,
});

/** BCP 47 locale for dates and numbers. Tests override it. */
export const UI_LOCALE = new InjectionToken<string>('UI_LOCALE', { factory: () => PAGE_LOCALE });

/**
 * Hand-made formats for an interface language the browser has no CLDR data
 * for (Albanian in Chrome), else null. Tests override it to simulate Chrome.
 */
export const LOCALE_FALLBACK = new InjectionToken<LocaleFallback | null>('LOCALE_FALLBACK', {
  factory: () => localeFallback(inject(UI_LANGUAGE), inject(UI_LOCALE)),
});

/** Shipped country names for such a language (see main.ts), else null: the browser names them. */
export const REGION_NAMES = new InjectionToken<Readonly<Record<string, string>> | null>(
  'REGION_NAMES',
  { factory: () => null },
);

export function provideRegionNames(table: Readonly<Record<string, string>> | null): Provider {
  return { provide: REGION_NAMES, useValue: table };
}

/**
 * Loads one language's dictionary. Each language is its own lazy chunk, so a
 * guest on roaming data downloads only the language they read.
 */
export function loadDictionary(language: UiLanguage): Promise<Dictionary> {
  switch (language) {
    case 'en':
      return import('./en').then((m) => m.EN);
    case 'sq':
      return import('./sq').then((m) => m.SQ);
    case 'de':
      return import('./de').then((m) => m.DE);
    case 'fr':
      return import('./fr').then((m) => m.FR);
    case 'it':
      return import('./it').then((m) => m.IT);
    case 'es':
      return import('./es').then((m) => m.ES);
  }
}

/**
 * Country names to ship for a language the browser cannot name countries in
 * (only Albanian needs it today), loaded as its own chunk and only then.
 */
export function loadRegionNames(
  language: UiLanguage,
  locale: string,
): Promise<Readonly<Record<string, string>> | null> {
  if (language !== 'sq' || !localeFallback(language, locale)) return Promise.resolve(null);
  return import('./sq/regions').then((m) => m.SQ_REGIONS);
}

export function provideDictionary(dictionary: Dictionary): Provider {
  return { provide: DICTIONARY, useValue: dictionary };
}

export function lookup(dictionary: unknown, key: string): string | null {
  let node: unknown = dictionary;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return null;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : null;
}

/**
 * Fills `{name}` placeholders. Values are inserted as text: templates bind
 * the result with interpolation, never as HTML.
 */
export function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

/**
 * Interface translations. The language is chosen once per page load (saved
 * choice, else browser preference); `use()` saves a new choice and reloads,
 * so every formatter and pure pipe picks it up consistently.
 *
 * Plurals: keys ending in `_one` / `_other` are selected with `plural()`
 * through `Intl.PluralRules`, which knows each language's rules. A language
 * that needs more forms (`_few`, `_many`) adds them; `_other` is the fallback.
 */
@Service()
export class I18n {
  private readonly document = inject(DOCUMENT);
  private readonly dictionary = inject(DICTIONARY);
  readonly language: UiLanguage = inject(UI_LANGUAGE);
  readonly locale: string = inject(UI_LOCALE);
  readonly dir = LANGUAGE_INFO[this.language].dir;
  /** Clock preference for times, when the language overrides its locale's default. */
  readonly hourCycle = LANGUAGE_INFO[this.language].hourCycle;
  /** Language the API is asked for; differs from `language` when hosts cannot write in it. */
  readonly apiLanguage = toApiLanguage(this.language);
  /** Set when the browser cannot format this language itself (see locale-fallback.ts). */
  readonly localeFallback: LocaleFallback | null = inject(LOCALE_FALLBACK);
  /** A country's name in the interface language. */
  readonly regionName: RegionNames = regionNames(this.locale, inject(REGION_NAMES));
  private readonly plurals = new Intl.PluralRules(this.locale);
  private languageNames: Intl.DisplayNames | null = null;
  private countryList: readonly CountryOption[] | null = null;
  private readonly chosen = signal<UiLanguage>(this.language);
  /** The language picked in the switcher: differs from `language` until the next page load. */
  readonly selected = this.chosen.asReadonly();

  constructor() {
    const root = this.document.documentElement;
    root.lang = this.language;
    root.dir = this.dir;
  }

  t(key: TranslationKey, params?: TranslationParams): string {
    return interpolate(lookup(this.dictionary, key) ?? key, params);
  }

  /** For keys built at run time from API values (`checkIn.options.<field>.<value>`). */
  find(key: string, params?: TranslationParams): string | null {
    const text = lookup(this.dictionary, key);
    return text === null ? null : interpolate(text, params);
  }

  /** `plural('common.nights', 3)` reads `common.nights_other`; `{count}` is filled in. */
  plural(baseKey: PluralKey, count: number, params?: TranslationParams): string {
    const values = { count: this.number(count), ...params };
    const category = this.plurals.select(count);
    return (
      this.find(`${baseKey}_${category}`, values) ??
      this.t(`${baseKey}_other` as TranslationKey, values)
    );
  }

  number(value: number): string {
    return this.localeFallback?.number(value) ?? new Intl.NumberFormat(this.locale).format(value);
  }

  /** "2 adults and 1 child": a conjunction list in the interface language. */
  list(items: readonly string[]): string {
    if (this.localeFallback) return this.localeFallback.list(items);
    try {
      return new Intl.ListFormat(this.locale, { type: 'conjunction' }).format(items);
    } catch {
      return items.join(', ');
    }
  }

  /** Every country, named and sorted in the interface language (for country fields). */
  countries(): readonly CountryOption[] {
    this.countryList ??= countryOptions(this.locale, this.regionName);
    return this.countryList;
  }

  /**
   * Name of a language in the interface language, e.g. `en` → "Englisch" in
   * German. The languages hosts write in are named by the dictionary (so the
   * name never depends on the browser's locale data); others by Intl.
   */
  languageName(code: string): string {
    const named = this.find(`common.languages.${code}`);
    if (named) return named;
    try {
      this.languageNames ??= new Intl.DisplayNames([this.locale], { type: 'language' });
      return this.languageNames.of(code) ?? code;
    } catch {
      return code;
    }
  }

  /**
   * Saves the language and reloads the page in it. With `reload: false` (a
   * guest link is waiting to be exchanged, and a reload would lose it) the
   * choice is saved and `selected` changes; the next full page load applies it.
   */
  use(language: UiLanguage, { reload = true }: { readonly reload?: boolean } = {}): void {
    if (language === this.chosen()) return;
    saveLanguage(language);
    this.chosen.set(language);
    if (reload && language !== this.language) this.document.defaultView?.location.reload();
  }
}

/** `{{ 'common.nav.home' | t }}` or `{{ 'home.greeting' | t: { name } }}`. */
@Pipe({ name: 't' })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18n);

  transform(key: TranslationKey, params?: TranslationParams): string {
    return this.i18n.t(key, params);
  }
}

/** `{{ count | tPlural: 'common.nights' }}`. */
@Pipe({ name: 'tPlural' })
export class TranslatePluralPipe implements PipeTransform {
  private readonly i18n = inject(I18n);

  transform(count: number, baseKey: PluralKey, params?: TranslationParams): string {
    return this.i18n.plural(baseKey, count, params);
  }
}
