import { inject, Pipe, type PipeTransform, Service } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { LanguageCode } from '@hapu/guest-contracts';
import { EN } from './en';
import { PAGE_LANGUAGE, PAGE_LOCALE, saveLanguage } from './language';
import { SQ } from './sq';
import type { PathsOf, Translations } from './translations';

export type TranslationKey = PathsOf<typeof EN>;
export type TranslationParams = Readonly<Record<string, string | number>>;

const DICTIONARIES: Readonly<Record<LanguageCode, Translations<typeof EN>>> = { en: EN, sq: SQ };

function lookup(dictionary: unknown, key: string): string | null {
  let node: unknown = dictionary;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return null;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : null;
}

function interpolate(template: string, params?: TranslationParams): string {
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
 * through `Intl.PluralRules`, which knows the rules of each language.
 */
@Service()
export class I18n {
  private readonly document = inject(DOCUMENT);
  readonly language: LanguageCode = PAGE_LANGUAGE;
  readonly locale: string = PAGE_LOCALE;
  private readonly plurals = new Intl.PluralRules(PAGE_LOCALE);

  constructor() {
    this.document.documentElement.lang = this.language;
  }

  t(key: TranslationKey, params?: TranslationParams): string {
    const text = lookup(DICTIONARIES[this.language], key) ?? lookup(EN, key) ?? key;
    return interpolate(text, params);
  }

  /** `plural('reservations.nights', 3)` reads `reservations.nights_one` or `_other`; `{count}` is filled in. */
  plural(baseKey: string, count: number, params?: TranslationParams): string {
    const category = this.plurals.select(count) === 'one' ? 'one' : 'other';
    return this.t(`${baseKey}_${category}` as TranslationKey, { count, ...params });
  }

  /** Saves the language and reloads the page in it. */
  use(language: LanguageCode): void {
    if (language === this.language) return;
    saveLanguage(language);
    this.document.defaultView?.location.reload();
  }
}

/** `{{ 'nav.dashboard' | t }}` or `{{ 'dashboard.greeting' | t: { name } }}`. */
@Pipe({ name: 't' })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18n);

  transform(key: TranslationKey, params?: TranslationParams): string {
    return this.i18n.t(key, params);
  }
}

/** `{{ count | tPlural: 'reservations.nights' }}`. */
@Pipe({ name: 'tPlural' })
export class TranslatePluralPipe implements PipeTransform {
  private readonly i18n = inject(I18n);

  transform(count: number, baseKey: string, params?: TranslationParams): string {
    return this.i18n.plural(baseKey, count, params);
  }
}
