import type { IsoDate, IsoDateTime, LocalTime } from '@hapu/guest-contracts';
import { calendarParts, type LocaleFallback } from './locale-fallback';

/**
 * Date, time and money formatting for a guest anywhere in the world staying
 * at a property anywhere in the world.
 *
 * - Stay dates (`IsoDate`) and wall-clock times (`LocalTime`) are already
 *   property-local: they are formatted as calendar values and never shifted
 *   into the phone's time zone.
 * - Instants (`IsoDateTime`) are formatted in the property's time zone, so
 *   "Opens at 14:00" means 14:00 at the door, wherever the guest's phone is set.
 * - Money arrives in ISO 4217 minor units with its currency.
 */
export interface FormatContext {
  readonly locale: string;
  readonly hourCycle?: 'h12' | 'h23';
  /** Set when the browser has no CLDR data for `locale` (see locale-fallback.ts). */
  readonly fallback?: LocaleFallback | null;
}

/** Noon UTC of a calendar date: formatting it in UTC can never move it to another day. */
export function calendarDate(date: IsoDate): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12));
}

function dateTimeFormat(
  context: FormatContext,
  options: Intl.DateTimeFormatOptions,
  timeZone?: string,
): Intl.DateTimeFormat {
  const withClock: Intl.DateTimeFormatOptions =
    options.hour && context.hourCycle ? { ...options, hourCycle: context.hourCycle } : options;
  try {
    return new Intl.DateTimeFormat(context.locale, { ...withClock, timeZone });
  } catch {
    // An unknown time zone from the API must not break the page: fall back to UTC
    // for calendar values and to the phone's zone for instants.
    return new Intl.DateTimeFormat(context.locale, {
      ...withClock,
      timeZone: timeZone === 'UTC' ? 'UTC' : undefined,
    });
  }
}

const DATE_STYLES = {
  /** "Sun 12 Jul" */
  short: { weekday: 'short', day: 'numeric', month: 'short' },
  /** "Sunday 12 July" */
  long: { weekday: 'long', day: 'numeric', month: 'long' },
  /** "12 Jul 2026" */
  withYear: { day: 'numeric', month: 'short', year: 'numeric' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

export type DateStyle = keyof typeof DATE_STYLES;

export function formatDate(
  context: FormatContext,
  date: IsoDate,
  style: DateStyle = 'short',
): string {
  if (context.fallback) {
    return context.fallback.date(calendarParts(calendarDate(date), 'UTC'), style);
  }
  return dateTimeFormat(context, DATE_STYLES[style], 'UTC').format(calendarDate(date));
}

/** "Sun 12 Jul – Wed 15 Jul", with the locale's own range conventions. */
export function formatDateRange(context: FormatContext, from: IsoDate, to: IsoDate): string {
  if (context.fallback) {
    return `${formatDate(context, from)} – ${formatDate(context, to)}`;
  }
  const format = dateTimeFormat(context, DATE_STYLES.short, 'UTC');
  return format.formatRange(calendarDate(from), calendarDate(to));
}

/** A property-local wall-clock time `HH:mm` in the guest's conventions: "14:00" or "2:00 PM". */
export function formatLocalTime(context: FormatContext, time: LocalTime): string {
  const [hours, minutes] = time.split(':').map(Number);
  const at = new Date(Date.UTC(2000, 0, 1, hours ?? 0, minutes ?? 0));
  if (context.fallback) return context.fallback.time(calendarParts(at, 'UTC'));
  return dateTimeFormat(context, { hour: 'numeric', minute: '2-digit' }, 'UTC').format(at);
}

const INSTANT_STYLES = {
  /** "Sun 12 Jul, 14:00" */
  dateTime: {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  },
  /** "Sun 12 Jul" */
  date: { weekday: 'short', day: 'numeric', month: 'short' },
  /** "14:00" */
  time: { hour: 'numeric', minute: '2-digit' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

export type InstantStyle = keyof typeof INSTANT_STYLES;

/** An instant in the property's time zone. */
export function formatInstant(
  context: FormatContext,
  instant: IsoDateTime,
  timeZone: string,
  style: InstantStyle = 'dateTime',
): string {
  const fallback = context.fallback;
  if (fallback) {
    const parts = calendarParts(new Date(instant), timeZone);
    if (style === 'date') return fallback.date(parts, 'short');
    return style === 'time' ? fallback.time(parts) : fallback.dateTime(parts);
  }
  return dateTimeFormat(context, INSTANT_STYLES[style], timeZone).format(new Date(instant));
}

/** Today's calendar date in a time zone, as `YYYY-MM-DD`. */
export function localDateIn(timeZone: string, now: Date = new Date()): IsoDate {
  const parts = dateTimeFormat(
    { locale: 'en-CA' },
    { year: 'numeric', month: '2-digit', day: '2-digit' },
    timeZone,
  ).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** UTC offset of a zone at an instant, e.g. "GMT+2"; used to compare zones. */
function utcOffset(timeZone: string | undefined, at: Date): string {
  const parts = dateTimeFormat({ locale: 'en-US' }, { timeZoneName: 'shortOffset' }, timeZone)
    .formatToParts(at)
    .find((p) => p.type === 'timeZoneName');
  return parts?.value ?? '';
}

/**
 * The property's zone in the guest's language ("Central European Time",
 * "Ora e Evropës Qendrore"), or null when the phone already uses the same
 * offset, so the note only appears when times would otherwise mislead.
 */
export function foreignTimeZoneName(
  context: FormatContext,
  timeZone: string,
  at: Date = new Date(),
  deviceTimeZone?: string,
): string | null {
  if (utcOffset(timeZone, at) === utcOffset(deviceTimeZone, at)) return null;
  // Without the language's own zone names, "GMT+2" beats an English zone name.
  const styles = context.fallback
    ? (['shortOffset'] as const)
    : (['longGeneric', 'shortOffset'] as const);
  for (const style of styles) {
    const name = dateTimeFormat(context, { timeZoneName: style }, timeZone)
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (name) return name;
  }
  return timeZone;
}

/** "in 3 hours", "tomorrow", "in 5 minutes": coarse on purpose, it is not a stopwatch. */
export function formatRelative(
  context: FormatContext,
  target: Date,
  now: Date = new Date(),
): string {
  const relative = (value: number, unit: 'minute' | 'hour' | 'day') =>
    context.fallback
      ? context.fallback.relative(value, unit)
      : new Intl.RelativeTimeFormat(context.locale, { numeric: 'auto' }).format(value, unit);
  const minutes = Math.round((target.getTime() - now.getTime()) / 60_000);
  if (Math.abs(minutes) < 60) return relative(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 36) return relative(hours, 'hour');
  return relative(Math.round(hours / 24), 'day');
}

/** Seconds as "0:45" for short waits (resend timers, retry-after). */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

/*
 * ISO 4217 minor-unit exponents that are not 2. CLDR (and so Intl) displays
 * some currencies with fewer decimals than ISO defines (ALL, HUF, ...), so
 * converting minor units with Intl's digits would show prices 100 times too
 * high; the API always sends ISO minor units.
 */
const ISO_MINOR_UNITS: Readonly<Record<string, number>> = {
  BIF: 0,
  CLP: 0,
  DJF: 0,
  GNF: 0,
  ISK: 0,
  JPY: 0,
  KMF: 0,
  KRW: 0,
  PYG: 0,
  RWF: 0,
  UGX: 0,
  UYI: 0,
  VND: 0,
  VUV: 0,
  XAF: 0,
  XOF: 0,
  XPF: 0,
  BHD: 3,
  IQD: 3,
  JOD: 3,
  KWD: 3,
  LYD: 3,
  OMR: 3,
  TND: 3,
  CLF: 4,
  UYW: 4,
};

export function minorUnitExponent(currency: string): number {
  return ISO_MINOR_UNITS[currency.toUpperCase()] ?? 2;
}

/** "€25", "€25.50", "1 500 Lekë", "¥3,000": decimals only when the price has them. */
export function formatMoney(context: FormatContext, amountMinor: number, currency: string): string {
  const exponent = minorUnitExponent(currency);
  const amount = amountMinor / 10 ** exponent;
  const fractionDigits = Number.isInteger(amount) ? 0 : exponent;
  if (context.fallback) return context.fallback.money(amount, currency, fractionDigits, exponent);
  try {
    return new Intl.NumberFormat(context.locale, {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: exponent,
    }).format(amount);
  } catch {
    const number = new Intl.NumberFormat(context.locale, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: exponent,
    }).format(amount);
    return `${number} ${currency}`;
  }
}
