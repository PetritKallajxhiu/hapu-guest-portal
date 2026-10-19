import { SQ_REGIONS } from '../i18n/sq/regions';
import { COUNTRY_CODES } from '../i18n/countries';
import {
  formatDate,
  formatInstant,
  formatLocalTime,
  formatMoney,
  formatRelative,
  type FormatContext,
} from './format';
import { ALBANIAN, calendarParts, hasLocaleData, localeFallback } from './locale-fallback';

/*
 * Node ships full ICU, so Intl's own Albanian output is the reference the
 * hand-made formats must match: a guest on Chrome (no Albanian data) and one
 * on Safari (with it) read the same thing.
 */
const CLDR: FormatContext = { locale: 'sq-AL', hourCycle: 'h23' };
const SHIM: FormatContext = { locale: 'sq-AL', hourCycle: 'h23', fallback: ALBANIAN };

const DAYS = Array.from({ length: 400 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 0, 1 + i * 3));
  return d.toISOString().slice(0, 10);
});

describe('the Albanian fallback formats', () => {
  it('match CLDR for calendar dates in every style, all year round', () => {
    for (const day of DAYS) {
      for (const style of ['short', 'long', 'withYear'] as const) {
        expect(formatDate(SHIM, day, style)).toBe(formatDate(CLDR, day, style));
      }
    }
  });

  it('match CLDR for times and instants in the property’s zone', () => {
    for (const time of ['00:05', '09:30', '14:00', '23:59']) {
      expect(formatLocalTime(SHIM, time)).toBe(formatLocalTime(CLDR, time));
    }
    for (const instant of ['2026-07-12T12:00:00.000Z', '2026-12-31T23:30:00.000Z']) {
      for (const style of ['dateTime', 'date', 'time'] as const) {
        expect(formatInstant(SHIM, instant, 'Europe/Tirane', style)).toBe(
          formatInstant(CLDR, instant, 'Europe/Tirane', style),
        );
      }
    }
  });

  it('match CLDR for relative times', () => {
    const now = new Date('2026-07-12T12:00:00.000Z');
    for (const minutes of [
      -2880, -1440, -180, -60, -5, -1, 0, 1, 5, 59, 60, 180, 1440, 2880, 5000,
    ]) {
      const target = new Date(now.getTime() + minutes * 60_000);
      expect({ minutes, text: formatRelative(SHIM, target, now) }).toEqual({
        minutes,
        text: formatRelative(CLDR, target, now),
      });
    }
  });

  it('match CLDR for numbers, lists and the currencies hosts use', () => {
    for (const value of [0, 7, 1234, 12345.5, 1500000]) {
      expect(ALBANIAN.number(value)).toBe(new Intl.NumberFormat('sq').format(value));
    }
    expect(ALBANIAN.list(['a', 'b'])).toBe(new Intl.ListFormat('sq').format(['a', 'b']));
    expect(ALBANIAN.list(['a', 'b', 'c'])).toBe(new Intl.ListFormat('sq').format(['a', 'b', 'c']));
    expect(formatMoney(SHIM, 2550, 'EUR')).toBe(formatMoney(CLDR, 2550, 'EUR'));
    expect(formatMoney(SHIM, 1250000, 'ALL')).toBe(formatMoney(CLDR, 1250000, 'ALL'));
  });

  it('ship a name for every country the forms offer', () => {
    const names = new Intl.DisplayNames(['sq'], { type: 'region' });
    for (const code of COUNTRY_CODES) expect(SQ_REGIONS[code]).toBe(names.of(code));
  });
});

describe('localeFallback', () => {
  it('is used only where the browser has no data for the language', () => {
    expect(hasLocaleData('de-DE')).toBe(true);
    expect(localeFallback('sq', 'sq-AL')).toBeNull(); // Node has Albanian; Chrome does not.
    const supported = vi.spyOn(Intl.DateTimeFormat, 'supportedLocalesOf').mockReturnValue([]);
    expect(localeFallback('sq', 'sq-AL')).toBe(ALBANIAN);
    expect(localeFallback('de', 'de-DE')).toBeNull();
    supported.mockRestore();
  });

  it('reads calendar parts in the given zone', () => {
    expect(calendarParts(new Date('2026-07-12T22:30:00.000Z'), 'Europe/Tirane')).toEqual({
      year: 2026,
      month: 7,
      day: 13,
      weekday: 1,
      hour: 0,
      minute: 30,
    });
  });
});
