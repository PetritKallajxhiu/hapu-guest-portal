import {
  GUEST_EDITABLE_CHECK_IN_STATUSES,
  type GuestStay,
  type IsoDateTime,
} from '@hapu/guest-contracts';

/**
 * The one thing the guest should do (or know) now, shown at the top of Home.
 * Derived only from what the API says about the stay: door access is offered
 * only when the API reports a door as available, never guessed from dates.
 */
export type NextStep =
  | { readonly kind: 'cancelled' }
  | { readonly kind: 'departed' }
  | { readonly kind: 'check_in'; readonly done: number; readonly total: number }
  | { readonly kind: 'changes_requested' }
  | { readonly kind: 'rejected' }
  | { readonly kind: 'reviewing'; readonly accessFrom: IsoDateTime | null }
  | { readonly kind: 'open' }
  | { readonly kind: 'not_yet'; readonly from: IsoDateTime | null }
  | { readonly kind: 'provisioning' }
  | { readonly kind: 'unavailable' }
  | { readonly kind: 'ended' }
  | { readonly kind: 'revoked' }
  | { readonly kind: 'no_doors' };

export type NextStepKind = NextStep['kind'];

export function nextStep(stay: GuestStay): NextStep {
  if (stay.status === 'cancelled') return { kind: 'cancelled' };
  if (stay.status === 'departed') return { kind: 'departed' };

  const checkIn = stay.checkIn;
  switch (checkIn.status) {
    case 'rejected':
      return { kind: 'rejected' };
    case 'changes_requested':
      return { kind: 'changes_requested' };
    case 'submitted':
      return { kind: 'reviewing', accessFrom: stay.access.availableFrom };
    default:
      break;
  }
  const editable =
    checkIn.status === 'not_started' || GUEST_EDITABLE_CHECK_IN_STATUSES.includes(checkIn.status);
  if (editable && checkIn.actionRequired) {
    return { kind: 'check_in', done: checkIn.guestsComplete, total: checkIn.guestsRequired };
  }

  switch (stay.access.state) {
    case 'available':
      return { kind: 'open' };
    case 'not_yet_available':
      return { kind: 'not_yet', from: stay.access.availableFrom };
    case 'provisioning':
      return { kind: 'provisioning' };
    case 'awaiting_check_in':
      return { kind: 'check_in', done: checkIn.guestsComplete, total: checkIn.guestsRequired };
    case 'awaiting_approval':
      return { kind: 'reviewing', accessFrom: stay.access.availableFrom };
    case 'device_offline':
    case 'unavailable':
      return { kind: 'unavailable' };
    case 'expired':
      return { kind: 'ended' };
    case 'revoked':
      return { kind: 'revoked' };
    case 'none':
      return { kind: 'no_doors' };
  }
}

/** Where each step's primary action leads, relative to `/stay`. Steps without one only inform. */
export const NEXT_STEP_LINKS: Readonly<Partial<Record<NextStepKind, string>>> = {
  check_in: 'check-in',
  changes_requested: 'check-in',
  rejected: 'help',
  open: 'access',
  not_yet: 'guide',
  provisioning: 'guide',
  unavailable: 'access',
  revoked: 'help',
  no_doors: 'guide',
  cancelled: 'help',
};
