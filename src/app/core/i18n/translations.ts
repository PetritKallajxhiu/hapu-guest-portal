/**
 * Shape check for translations: every other language must provide exactly
 * the keys of the English dictionary, with string values.
 */
export type Translations<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : Translations<T[K]>;
};

/** Dotted paths of every string in a dictionary, e.g. `nav.dashboard`. */
export type PathsOf<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : PathsOf<T[K], `${Prefix}${K}.`>;
}[keyof T & string];
