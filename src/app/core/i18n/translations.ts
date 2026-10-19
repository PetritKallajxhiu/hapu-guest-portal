/**
 * Shape check for translations: every other language must provide exactly
 * the keys of the English dictionary, with string values. Missing and extra
 * keys are compile errors.
 */
export type Translations<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : Translations<T[K]>;
};

/** Dotted paths of every string in a dictionary, e.g. `common.nav.home`. */
export type PathsOf<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : PathsOf<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** Base keys of plural pairs: `home.nights` for `home.nights_one` / `home.nights_other`. */
export type PluralBaseOf<P extends string> = P extends `${infer Base}_one` ? Base : never;
