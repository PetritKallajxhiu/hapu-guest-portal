import { inject, Service } from '@angular/core';
import type { IsoDate, IsoDateTime, LocalTime } from '@hapu/guest-contracts';
import { I18n } from '../i18n/i18n';
import {
  type DateStyle,
  type FormatContext,
  foreignTimeZoneName,
  formatDate,
  formatDateRange,
  formatInstant,
  formatLocalTime,
  formatMoney,
  formatRelative,
  type InstantStyle,
} from './format';

/** The formatting functions of ./format bound to the interface locale. */
@Service()
export class Formatter {
  private readonly i18n = inject(I18n);
  private readonly context: FormatContext = {
    locale: this.i18n.locale,
    hourCycle: this.i18n.hourCycle,
    fallback: this.i18n.localeFallback,
  };

  date(date: IsoDate, style?: DateStyle): string {
    return formatDate(this.context, date, style);
  }

  dateRange(from: IsoDate, to: IsoDate): string {
    return formatDateRange(this.context, from, to);
  }

  time(time: LocalTime): string {
    return formatLocalTime(this.context, time);
  }

  instant(instant: IsoDateTime, timeZone: string, style?: InstantStyle): string {
    return formatInstant(this.context, instant, timeZone, style);
  }

  relative(target: IsoDateTime | Date, now?: Date): string {
    return formatRelative(this.context, new Date(target), now);
  }

  money(amountMinor: number, currency: string): string {
    return formatMoney(this.context, amountMinor, currency);
  }

  /** The property's zone name when it differs from the phone's, else null. */
  foreignTimeZone(timeZone: string, at?: Date): string | null {
    return foreignTimeZoneName(this.context, timeZone, at);
  }
}
