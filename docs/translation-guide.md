# Translation guide

## Two kinds of language

|       | Interface languages                                                        | Host-content languages                                                                                                               |
| ----- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| What  | Everything the portal itself says: buttons, headings, errors, field labels | Texts the host writes (guide, door instructions, messages, services) and texts the API resolves (consents, notices, unlock guidance) |
| Where | Typed dictionaries in `src/app/core/i18n/<code>/`                          | The API: `LANGUAGES` in the contracts (`en`, `sq`)                                                                                   |
| Today | `en`, `sq`, `de`, `fr`, `it`, `es`                                         | `en`, `sq`                                                                                                                           |

The interface offers more languages than hosts can write in, so a guest can
read the portal in German while the host's door instructions arrive in
English. The portal stays honest about it:

- It **never asks the API for a language it does not support**: `toApiLanguage()`
  ([languages.ts](../src/app/core/i18n/languages.ts)) sends the interface language
  when it is in `LANGUAGES`, else `en` (session creation, the switcher, the check
  on every load).
- Host texts carry their real language in a `lang` attribute (screen readers
  pronounce them correctly), and when it differs from the interface a note says
  so: "Ihr Gastgeber hat dies auf Englisch verfasst."
  ([host-language-note.ts](../src/app/shell/host-language-note.ts)).
- The API falls back to the property's default language when the host did not
  write in the session language; `GuestSession.availableLanguages` tells the
  portal which language the texts are really in.

The interface language is chosen from, in order: the guest's saved choice
(the only value the portal stores in the browser), the browser's languages,
English. Switching reloads the page so every format follows.

## Files

```
src/app/core/i18n/
  en/            English, one file per page namespace: the source of truth for keys
  sq/index.ts    Albanian        sq/regions.ts  Albanian country names (see Locale data)
  de/ fr/ it/ es/index.ts
  languages.ts   UI_LANGUAGES, LANGUAGE_INFO (own name, default locale, clock), language choice
  i18n.ts        I18n service, `t` and `tPlural` pipes, lazy dictionary loading
src/main.ts      BOOT_ERROR: the one message shown when no dictionary could load
src/testing/i18n.ts   every dictionary, for tests
```

Each language is its own lazy chunk: a guest downloads only the language they read.

## Rules for every text

- **Keys come from English.** Every other dictionary is typed
  `Translations<typeof EN>`: a missing or extra key is a compile error.
  `dictionaries.spec.ts` also checks placeholders, plural forms, empty strings,
  markup, and that texts are actually translated.
- **Whole sentences, with placeholders.** `'Access opens {date} at {time}'`, never
  glued fragments; translators may move `{date}` anywhere. Values are inserted as
  text (no HTML, no markup in dictionaries).
- **Plurals** use suffixed keys selected by `Intl.PluralRules`: `nights_one` /
  `nights_other`, plus `_few` / `_many` … for languages that need them (the test
  lists which). Use `{count}` for the number; `i18n.plural()` formats it.
- **Dates, times, numbers, money, lists, country names** are never written in a
  dictionary: use `Formatter` (dates and instants in the **property's** time
  zone), `i18n.number()`, `i18n.list()`, `i18n.regionName()`.
- **Labels of API values** are keys built from the value:
  `checkIn.fields.<field>`, `checkIn.options.<field>.<value>`,
  `access.states.<state>.label`, `access.kinds.<kind>`. When the contracts add a
  value, add its key in every language.
- **Plain words** (see the design doc): "Your host will review your details",
  not "submission pending approval"; never name providers, devices or APIs.
- **Honest about doors**: only the confirmed outcome may say a door is unlocked.

## Style per language

- **English** (British spelling: "licence", "centre"): direct, friendly, short sentences.
- **Albanian (sq)**: address the guest formally with **ju** in sentences
  ("Kontrolloni lidhjen dhe provoni përsëri"); buttons use the singular
  imperative, as Albanian interfaces do ("Ruaj dhe vazhdo", "Provo përsëri").
  Always ë and ç, never ASCII stand-ins (a test checks common words). 24-hour
  clock. Insert dates after a colon or "më", never inside a case-inflected
  phrase ("Hyrja hapet: {date}, në orën {time}"). Prefer neutral wording over a
  gendered pronoun for the host ("sapo regjistrimi të miratohet").
- **German**: formal **Sie**; umlauts and ß (a test checks them).
- **French**: **vous**; narrow no-break space (` `) before `? ! : ;` and `%`; typographic apostrophe `’`.
- **Italian**: **tu**, as Italian travel apps do.
- **Spanish**: **tú**, no vosotros, words understood in Spain and Latin America ("teléfono", "estacionamiento").

## Locale data (why Albanian has a fallback)

Formats come from the browser's CLDR data through `Intl`. Chrome (desktop and
Android) ships that data only for its own interface languages, and **Albanian is
not one of them**: there `Intl.DateTimeFormat('sq')` silently answers in English.
For such a language the portal uses hand-made formats
([locale-fallback.ts](../src/app/core/format/locale-fallback.ts)) that match CLDR
(tests compare them with Node's full ICU), and a shipped table of country names
(`sq/regions.ts`, loaded only when needed). Language names in "Your host wrote
this in …" come from the dictionaries (`common.languages`) for the same reason.

When adding a language, check it in Chrome: if
`Intl.DateTimeFormat.supportedLocalesOf(['<code>'])` is empty there, add a
fallback next to `ALBANIAN` (and a regions table) the same way.

## Adding an interface language

1. Add the code to `UI_LANGUAGES` and its entry to `LANGUAGE_INFO` in
   `languages.ts` (its own name, default locale, writing direction, and
   `hourCycle` if everyday usage differs from CLDR).
2. Create `src/app/core/i18n/<code>/index.ts` exporting a
   `Translations<typeof EN>` constant (copy a complete language and translate
   every string), with a header comment stating its conventions.
3. Add it to `loadDictionary()` in `i18n.ts`, to `BOOT_ERROR` in `src/main.ts`,
   and to `DICTIONARIES` in `src/testing/i18n.ts`.
4. Check locale data in Chrome (above).
5. Run `pnpm typecheck && pnpm test`: missing keys, placeholders and plural
   forms fail there. Have a native speaker review the texts in context (the
   journey, every door state, errors).

Keep a language only if it is complete and reviewed: a half-translated
interface is worse than English.

## Adding a host-content language

That starts in hapu-host-platform: add the code to `LANGUAGES` in the guest
contracts (and the API, dashboard and emails), then `pnpm contracts:sync` here.
The portal then:

- sends the language to the API automatically when the interface uses it (`toApiLanguage`);
- needs its name in every dictionary under `common.languages.<code>` (the English
  dictionary enforces this with `satisfies Record<LanguageCode, string>`);
- needs an interface dictionary for it, if it does not have one yet (above).

## Reviewing a translation

- Read it in the running portal on a phone, not only in the file.
- Walk the journey: open a link, every link problem, check-in with errors, review, every door state and unlock outcome, guide, extras, help, sign out.
- Check line breaks on a 320 px wide screen: long words in buttons wrap, nothing overflows.
- Check that host texts in another language are announced with the note.
