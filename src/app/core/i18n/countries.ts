/**
 * Countries for nationality, residence and document fields: ISO 3166-1
 * alpha-2 codes plus XK (Kosovo, the code used by CLDR and most travel
 * documents' issuing authorities), without the uninhabited territories.
 * Names come from the browser's own CLDR data in the interface language, so
 * every interface language gets every country name without a dictionary
 * (except where the browser lacks the language: see `regionNames`).
 */
export const COUNTRY_CODES: readonly string[] = (
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR ' +
  'BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ ' +
  'EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW ' +
  'GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY ' +
  'KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU ' +
  'MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT ' +
  'PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC ' +
  'TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK ' +
  'YE YT ZA ZM ZW'
).split(' ');

export interface CountryOption {
  readonly code: string;
  readonly name: string;
}

/** A country's name in the interface language, from its ISO code. */
export type RegionNames = (code: string) => string;

function displayNames(locale: string): Intl.DisplayNames | null {
  try {
    return new Intl.DisplayNames([locale], { type: 'region', fallback: 'code' });
  } catch {
    return null;
  }
}

/**
 * Country names from the browser's CLDR data, or from a shipped table for a
 * language the browser has no data for (Albanian in Chrome, see main.ts).
 */
export function regionNames(
  locale: string,
  table: Readonly<Record<string, string>> | null = null,
): RegionNames {
  if (table) return (code) => table[code.toUpperCase()] ?? code;
  const names = displayNames(locale);
  return (code) => names?.of(code.toUpperCase()) ?? code;
}

/** Every country, named and sorted in the interface language. */
export function countryOptions(locale: string, names: RegionNames): readonly CountryOption[] {
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, { sensitivity: 'base' });
  } catch {
    collator = new Intl.Collator();
  }
  return COUNTRY_CODES.map((code) => ({ code, name: names(code) })).sort((a, b) =>
    collator.compare(a.name, b.name),
  );
}
