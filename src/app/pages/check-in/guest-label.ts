import type { GuestPerson } from '@hapu/guest-contracts';
import type { I18n } from '../../core/i18n/i18n';
import { personName } from './guest-fields';

/** The guest's name, or "Guest 2" before one was typed (numbered in display order). */
export function guestLabel(i18n: I18n, guest: GuestPerson, index: number): string {
  return (
    personName(guest.data) ?? i18n.t('checkIn.guests.unnamed', { number: i18n.number(index + 1) })
  );
}

/** "Main guest", "Adult" or "Child". */
export function guestRole(i18n: I18n, guest: GuestPerson): string {
  if (guest.isLead) return i18n.t('checkIn.guests.lead');
  return i18n.t(guest.category === 'child' ? 'checkIn.guests.child' : 'checkIn.guests.adult');
}

/** "Ready", "Not started" or "2 details missing". */
export function guestProgress(i18n: I18n, guest: GuestPerson): string {
  if (guest.complete) return i18n.t('checkIn.guests.ready');
  const filled = Object.values(guest.data).some((value) => String(value ?? '').trim());
  if (!filled && !guest.documents.length) return i18n.t('checkIn.guests.notStarted');
  if (guest.missingFields.length)
    return i18n.plural('checkIn.guests.missing', guest.missingFields.length);
  return i18n.t(
    guest.documentPolicy === 'required'
      ? 'checkIn.guests.photoMissing'
      : 'checkIn.guests.incomplete',
  );
}
