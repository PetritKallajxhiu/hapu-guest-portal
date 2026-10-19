import {
  foreignTimeZoneName,
  formatCountdown,
  formatDate,
  formatDateRange,
  formatInstant,
  formatLocalTime,
  formatMoney,
  formatRelative,
  localDateIn,
  minorUnitExponent,
} from './format';

const GB = { locale: 'en-GB' };
const US = { locale: 'en-US' };
const SQ = { locale: 'sq-AL', hourCycle: 'h23' as const };

describe('stay dates', () => {
  it('formats a calendar date without shifting it, whatever the zone', () => {
    // 12 July stays 12 July: it is formatted as a date, not as midnight somewhere.
    expect(formatDate(GB, '2026-07-12')).toBe('Sun 12 Jul');
    expect(formatDate(US, '2026-07-12', 'long')).toBe('Sunday, July 12');
    expect(formatDate(SQ, '2026-07-12', 'long')).toBe('e diel, 12 korrik');
  });

  it('formats a range with the locale’s own conventions', () => {
    expect(formatDateRange(GB, '2026-07-12', '2026-07-15').replace(/\s/g, ' ')).toBe(
      'Sun 12 Jul – Wed 15 Jul',
    );
  });
});

describe('local times', () => {
  it('follows the guest’s clock: 24-hour in Europe, 12-hour in the US', () => {
    expect(formatLocalTime(GB, '14:00')).toBe('14:00');
    expect(formatLocalTime(US, '14:00')).toBe('2:00 PM');
  });

  it('writes Albanian times on the 24-hour clock people use', () => {
    expect(formatLocalTime(SQ, '14:00')).toBe('14:00');
    expect(formatLocalTime(SQ, '09:30')).toBe('09:30');
  });
});

describe('instants', () => {
  const opening = '2026-07-12T12:00:00.000Z';

  it('shows the time at the property, not on the phone', () => {
    expect(formatInstant(GB, opening, 'Europe/Tirane', 'time')).toBe('14:00');
    expect(formatInstant(GB, opening, 'America/New_York', 'time')).toBe('8:00');
    expect(formatInstant(GB, opening, 'Asia/Tokyo', 'dateTime')).toBe('Sun 12 Jul, 21:00');
  });

  it('does not break on an unknown time zone', () => {
    expect(() => formatInstant(GB, opening, 'Mars/Olympus', 'time')).not.toThrow();
  });

  it('knows today in the property’s zone', () => {
    const lateEvening = new Date('2026-07-14T22:30:00.000Z');
    expect(localDateIn('Europe/Tirane', lateEvening)).toBe('2026-07-15');
    expect(localDateIn('America/New_York', lateEvening)).toBe('2026-07-14');
  });

  it('names the property’s zone only when the phone uses another offset', () => {
    const at = new Date('2026-07-12T12:00:00.000Z');
    expect(foreignTimeZoneName(GB, 'Europe/Tirane', at, 'Europe/Rome')).toBeNull();
    expect(foreignTimeZoneName(GB, 'Europe/Tirane', at, 'America/New_York')).toBe(
      'Central European Time',
    );
  });
});

describe('relative times and countdowns', () => {
  const now = new Date('2026-07-12T10:00:00.000Z');

  it('is coarse: minutes, hours, then days', () => {
    expect(formatRelative(GB, new Date('2026-07-12T10:20:00.000Z'), now)).toBe('in 20 minutes');
    expect(formatRelative(GB, new Date('2026-07-12T13:00:00.000Z'), now)).toBe('in 3 hours');
    expect(formatRelative(GB, new Date('2026-07-15T10:00:00.000Z'), now)).toBe('in 3 days');
    expect(formatRelative(SQ, new Date('2026-07-12T13:00:00.000Z'), now)).toBe('pas 3 orësh');
  });

  it('counts down in minutes and seconds', () => {
    expect(formatCountdown(45)).toBe('0:45');
    expect(formatCountdown(61.2)).toBe('1:02');
    expect(formatCountdown(-3)).toBe('0:00');
  });
});

describe('money', () => {
  it('converts ISO 4217 minor units, also where CLDR shows fewer decimals', () => {
    expect(minorUnitExponent('EUR')).toBe(2);
    expect(minorUnitExponent('ALL')).toBe(2);
    expect(minorUnitExponent('JPY')).toBe(0);
    expect(minorUnitExponent('KWD')).toBe(3);
  });

  it('formats prices for the guest, with decimals only when there are any', () => {
    expect(formatMoney(GB, 2500, 'EUR')).toBe('€25');
    expect(formatMoney(GB, 2550, 'EUR')).toBe('€25.50');
    expect(formatMoney({ locale: 'de-DE' }, 2550, 'EUR').replace(/\s/g, ' ')).toBe('25,50 €');
    expect(formatMoney(GB, 3000, 'JPY')).toBe('JP¥3,000');
    // 1 500 lekë arrive as 150 000 minor units; Intl alone would show 150 000.
    expect(formatMoney(SQ, 150000, 'ALL').replace(/\s/g, ' ')).toMatch(/^1 ?500 Lekë$/);
  });

  it('still shows an amount for an unknown currency code', () => {
    expect(formatMoney(GB, 1200, 'XYZ1')).toBe('12 XYZ1');
  });
});
