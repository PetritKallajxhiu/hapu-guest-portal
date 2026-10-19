import { DICTIONARIES } from '../../../testing/i18n';
import { EN } from './en';
import { LANGUAGE_INFO, UI_LANGUAGES } from './languages';

type Leaf = [path: string, value: string];

function leaves(node: unknown, prefix = ''): Leaf[] {
  if (typeof node === 'string') return [[prefix, node]];
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
    leaves(value, prefix ? `${prefix}.${key}` : key),
  );
}

const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const english = new Map(leaves(EN));

/** Strings that are the same in every language (names, formats, pure placeholders). */
const SAME_EVERYWHERE = new Set([
  'guide.wifi.heading',
  'guide.sections.wifi',
  'help.host.whatsapp',
  'services.pricing.fixed',
]);

describe.each(UI_LANGUAGES.filter((l) => l !== 'en'))('the %s dictionary', (language) => {
  const dictionary = new Map(leaves(DICTIONARIES[language]));

  it('has exactly the English keys', () => {
    expect([...dictionary.keys()].sort()).toEqual([...english.keys()].sort());
  });

  it('keeps every placeholder, so no value is dropped or left as {name}', () => {
    for (const [key, value] of english) {
      expect({ key, placeholders: placeholders(dictionary.get(key) ?? '') }).toEqual({
        key,
        placeholders: placeholders(value),
      });
    }
  });

  it('has no empty texts and no markup', () => {
    for (const [key, value] of dictionary) {
      expect({ key, empty: !value.trim() }).toEqual({ key, empty: false });
      expect({ key, markup: /<[a-z/]/i.test(value) }).toEqual({ key, markup: false });
    }
  });

  it('is actually translated', () => {
    const untranslated = [...dictionary].filter(
      ([key, value]) => !SAME_EVERYWHERE.has(key) && value === english.get(key),
    );
    // Single loanwords may be shared (Check-in, Email, Garage); a sentence left in English may not.
    expect(untranslated.filter(([, value]) => value.includes(' '))).toEqual([]);
    expect(untranslated.length).toBeLessThan(dictionary.size / 20);
  });

  it('has every plural form its language uses', () => {
    const rules = new Intl.PluralRules(LANGUAGE_INFO[language].locale);
    const bases = [...english.keys()].filter((k) => k.endsWith('_one')).map((k) => k.slice(0, -4));
    // Counts guests and nights realistically meet; `many` (millions in fr/it/es) falls back to `_other`.
    const categories = new Set(Array.from({ length: 1001 }, (_, n) => rules.select(n)));
    for (const base of bases) {
      for (const category of categories) {
        expect(dictionary.has(`${base}_${category}`) || category === 'other').toBe(true);
      }
      expect(dictionary.has(`${base}_other`)).toBe(true);
    }
  });
});

describe('the Albanian dictionary', () => {
  const values = leaves(DICTIONARIES.sq).map(([, value]) => value);
  const all = values.join(' ');

  it('is written with ë and ç, not their ASCII stand-ins', () => {
    expect((all.match(/ë/g) ?? []).length).toBeGreaterThan(100);
    expect(all).toMatch(/ç/);
    const asciiForms =
      /\b(eshte|nje|per|nese|ketu|vetem|ndihme|mikpritesi|kerkese|kerkesa|deri ne|tuaje)\b/i;
    for (const value of values)
      expect({ value, ascii: asciiForms.test(value) }).toEqual({ value, ascii: false });
  });
});

describe('the German dictionary', () => {
  it('uses umlauts and ß, not ae/oe/ue stand-ins', () => {
    const all = leaves(DICTIONARIES.de)
      .map(([, value]) => value)
      .join(' ');
    expect(all).toMatch(/[äöüß]/);
    expect(all).not.toMatch(/\b(fuer|Tuer|Schluessel|moeglich|koennen)\b/);
  });
});
