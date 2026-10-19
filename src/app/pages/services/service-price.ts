import type { GuestService } from '@hapu/guest-contracts';
import type { Formatter } from '../../core/format/formatter';
import type { I18n } from '../../core/i18n/i18n';

/** "Free", "€25 per night", "Price on request": a whole sentence per pricing, never glued fragments. */
export function servicePrice(i18n: I18n, format: Formatter, service: GuestService): string {
  switch (service.pricing) {
    case 'free':
      return i18n.t('services.pricing.free');
    case 'on_request':
      return i18n.t('services.pricing.on_request');
    default: {
      if (service.priceMinor === null) return i18n.t('services.pricing.on_request');
      const price = format.money(service.priceMinor, service.currency);
      return i18n.t(`services.pricing.${service.pricing}`, { price });
    }
  }
}
