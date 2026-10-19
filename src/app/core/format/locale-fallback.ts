/**
 * Formatting for an interface language whose CLDR data the browser lacks.
 *
 * Chrome (desktop and Android) ships Intl data only for its own interface
 * languages, and Albanian is not one of them: there `Intl.DateTimeFormat('sq')`,
 * `NumberFormat`, `ListFormat` and `RelativeTimeFormat` silently answer in
 * English ("Monday, October 19" in the middle of an Albanian sentence). For
 * such a language the portal composes the few formats it uses itself, with
 * the same output as CLDR (what Safari, Firefox and Node print).
 */

/** A moment broken down in the time zone it is shown in. */
export interface CalendarParts {
  readonly year: number;
  /** 1–12 */
  readonly month: number;
  readonly day: number;
  /** 0 = Sunday */
  readonly weekday: number;
  readonly hour: number;
  readonly minute: number;
}

export type FallbackDateStyle = 'short' | 'long' | 'withYear';
export type RelativeUnit = 'minute' | 'hour' | 'day';

export interface LocaleFallback {
  date(parts: CalendarParts, style: FallbackDateStyle): string;
  time(parts: CalendarParts): string;
  dateTime(parts: CalendarParts): string;
  relative(value: number, unit: RelativeUnit): string;
  list(items: readonly string[]): string;
  number(value: number, minimumFractionDigits?: number, maximumFractionDigits?: number): string;
  money(
    amount: number,
    currency: string,
    minimumFractionDigits: number,
    maximumFractionDigits: number,
  ): string;
  megabytes(value: number): string;
}

const NBSP = ' ';
const pad = (value: number) => String(value).padStart(2, '0');

/** CLDR Albanian (sq): 24-hour clock (see LANGUAGE_INFO), comma decimals, no-break-space groups. */
const MONTHS = [
  'janar',
  'shkurt',
  'mars',
  'prill',
  'maj',
  'qershor',
  'korrik',
  'gusht',
  'shtator',
  'tetor',
  'nëntor',
  'dhjetor',
];
const MONTHS_SHORT = [
  'jan',
  'shk',
  'mar',
  'pri',
  'maj',
  'qer',
  'korr',
  'gush',
  'sht',
  'tet',
  'nën',
  'dhj',
];
const WEEKDAYS = ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'];
const WEEKDAYS_SHORT = ['die', 'hën', 'mar', 'mër', 'enj', 'pre', 'sht'];
const CURRENCY_SYMBOLS: Readonly<Record<string, string>> = {
  ALL: 'Lekë',
  EUR: '€',
  GBP: '£',
  USD: 'US$',
};

function albanianNumber(
  value: number,
  minimumFractionDigits = 0,
  maximumFractionDigits = 3,
): string {
  const [whole = '0', decimals = ''] = Math.abs(value).toFixed(maximumFractionDigits).split('.');
  let fraction = decimals.replace(/0+$/, '');
  while (fraction.length < minimumFractionDigits) fraction += '0';
  // Groups of three only from five digits on: "1234", "12 345".
  const grouped = whole.length < 5 ? whole : whole.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${value < 0 ? '-' : ''}${grouped}${fraction ? `,${fraction}` : ''}`;
}

export const ALBANIAN: LocaleFallback = {
  date({ year, month, day, weekday }, style) {
    switch (style) {
      case 'long':
        return `${WEEKDAYS[weekday]}, ${day} ${MONTHS[month - 1]}`;
      case 'withYear':
        return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
      default:
        return `${WEEKDAYS_SHORT[weekday]}, ${day} ${MONTHS_SHORT[month - 1]}`;
    }
  },
  time: ({ hour, minute }) => `${pad(hour)}:${pad(minute)}`,
  dateTime(parts) {
    return `${this.date(parts, 'short')}, ${this.time(parts)}`;
  },
  relative(value, unit) {
    const n = Math.abs(value);
    const count = albanianNumber(n);
    if (unit === 'day' && value === 1) return 'nesër';
    if (unit === 'day' && value === -1) return 'dje';
    if (value === 0) return { minute: 'këtë minutë', hour: 'këtë orë', day: 'sot' }[unit];
    if (value > 0) {
      const word = {
        minute: n === 1 ? 'minute' : 'minutash',
        hour: n === 1 ? 'ore' : 'orësh',
        day: n === 1 ? 'dite' : 'ditësh',
      }[unit];
      return `pas ${count} ${word}`;
    }
    const word = { minute: n === 1 ? 'minutë' : 'minuta', hour: 'orë', day: 'ditë' }[unit];
    return `${count} ${word} më parë`;
  },
  list(items) {
    if (items.length <= 1) return items[0] ?? '';
    return `${items.slice(0, -1).join(', ')} dhe ${items[items.length - 1]}`;
  },
  number: albanianNumber,
  money(amount, currency, minimumFractionDigits, maximumFractionDigits) {
    const code = currency.toUpperCase();
    const number = albanianNumber(amount, minimumFractionDigits, maximumFractionDigits);
    return `${number}${NBSP}${CURRENCY_SYMBOLS[code] ?? code}`;
  },
  megabytes: (value) => `${albanianNumber(value, 0, 0)}${NBSP}MB`,
};

/** Whether this browser has CLDR formatting data for a locale. */
export function hasLocaleData(locale: string): boolean {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([locale]).length > 0;
  } catch {
    return false;
  }
}

/** The fallback for a language the browser cannot format, or null when Intl has it (or none exists). */
export function localeFallback(language: string, locale: string): LocaleFallback | null {
  if (hasLocaleData(locale)) return null;
  return language === 'sq' ? ALBANIAN : null;
}

const WEEKDAY_INDEX: Readonly<Record<string, number>> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** The parts of `date` in `timeZone` (English is the one locale every browser has). */
export function calendarParts(date: Date, timeZone: string | undefined): CalendarParts {
  let format: Intl.DateTimeFormat;
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  };
  try {
    format = new Intl.DateTimeFormat('en-US', { ...options, timeZone });
  } catch {
    format = new Intl.DateTimeFormat('en-US', options);
  }
  const parts = format.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return {
    year: Number(part('year')),
    month: Number(part('month')),
    day: Number(part('day')),
    weekday: WEEKDAY_INDEX[part('weekday')] ?? 0,
    hour: Number(part('hour')) % 24,
    minute: Number(part('minute')),
  };
}
