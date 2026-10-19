import type { GuestStay } from '@hapu/guest-contracts';
import type { RegionNames } from '../../core/i18n/countries';

/** Countries that write the postal code after the town ("London SW1A 1AA", "Austin, TX 78701"). */
const POSTCODE_AFTER_CITY = new Set(['AU', 'CA', 'GB', 'IE', 'IN', 'NZ', 'US', 'ZA']);

/**
 * The property's address as lines, following the country's habit for where
 * the postal code goes, with the country named in the interface language.
 */
export function addressLines(
  address: GuestStay['property']['address'],
  regionName: RegionNames,
): string[] {
  const code = address.country.toUpperCase();
  const postal = address.postalCode?.trim() ?? '';
  const city = address.city.trim();
  const town = POSTCODE_AFTER_CITY.has(code)
    ? [city, postal].filter(Boolean).join(' ')
    : [postal, city].filter(Boolean).join(' ');
  return [address.line1, address.line2 ?? '', town, regionName(code)]
    .map((line) => line.trim())
    .filter(Boolean);
}
