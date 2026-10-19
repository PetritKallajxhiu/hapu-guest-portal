import { DOCUMENT } from '@angular/common';
import {
  inject,
  InjectionToken,
  Pipe,
  type PipeTransform,
  type Provider,
  Service,
} from '@angular/core';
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
  private readonly plurals = new Intl.PluralRules(this.locale);
  private languageNames: Intl.DisplayNames | null = null;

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
    return new Intl.NumberFormat(this.locale).format(value);
  }

  /** Name of a language in the interface language, e.g. `en` → "Englisch" in German. */
  languageName(code: string): string {
    try {
      this.languageNames ??= new Intl.DisplayNames([this.locale], { type: 'language' });
      return this.languageNames.of(code) ?? code;
    } catch {
      return code;
    }
  }

  /** Saves the language and reloads the page in it. */
  use(language: UiLanguage): void {
    if (language === this.language) return;
    saveLanguage(language);
    this.document.defaultView?.location.reload();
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
