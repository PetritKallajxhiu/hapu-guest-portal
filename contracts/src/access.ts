import type { Id, IsoDateTime } from './common.js';

/** How a guest can get through a door. */
export const ACCESS_METHODS = [
  /** An "Open" button in the guest portal sends a command through the device's cloud or gateway. */
  'remote_unlock',
  /** A time-limited keypad code created on the device for this stay. */
  'pin',
  /** A physical key, key box or reception handover described by the host. Not controlled by Hapu. */
  'manual',
] as const;
export type AccessMethod = (typeof ACCESS_METHODS)[number];

export const ACCESS_POINT_KINDS = [
  'building_entrance',
  'unit_door',
  'gate',
  'garage',
  'common_area',
  'other',
] as const;
export type AccessPointKind = (typeof ACCESS_POINT_KINDS)[number];

/**
 * Whether a guest can use an access point right now, and if not, why.
 * Computed by the API from the grant, the schedule, the check-in and the device.
 */
export const GUEST_ACCESS_STATES = [
  'available',
  'not_yet_available',
  'awaiting_check_in',
  'awaiting_approval',
  'provisioning',
  'expired',
  'revoked',
  'device_offline',
  'unavailable',
] as const;
export type GuestAccessState = (typeof GUEST_ACCESS_STATES)[number];

export interface GuestAccessPoint {
  id: Id;
  name: string;
  kind: AccessPointKind;
  method: AccessMethod;
  state: GuestAccessState;
  availableFrom: IsoDateTime | null;
  availableUntil: IsoDateTime | null;
  /**
   * Host instructions for this door, resolved to the session language. Empty
   * until the guest may use the door now or within a day (live access, an
   * accepted check-in and, where the property asks, a confirmed code).
   */
  instructions: string;
  /** What to do if the door does not open. Empty while `instructions` is. */
  troubleshooting: string;
  /** True when the PIN can be revealed now (method `pin`, state `available`). */
  pinAvailable: boolean;
  /**
   * True when the device is a development simulator. The portal must say that
   * no physical door is controlled.
   */
  simulated: boolean;
}

export interface GuestAccess {
  /** Guests may need to prove they hold the booking email before opening doors. */
  verification: GuestVerificationState;
  accessPoints: GuestAccessPoint[];
  /** Shown above the list, e.g. "Access opens on 12 Jul at 14:00". */
  checkInTime: IsoDateTime | null;
  checkOutTime: IsoDateTime | null;
}

export interface GuestVerificationState {
  required: boolean;
  verified: boolean;
  /** Masked destination, e.g. `j•••@example.com`, when a code can be sent. */
  destination: string | null;
}

export interface SendVerificationCodeResponse {
  destination: string;
  /** When another code may be requested. */
  resendAvailableAt: IsoDateTime;
}

export interface ConfirmVerificationRequest {
  code: string;
}

export const VERIFICATION_CODE_LENGTH = 6;

/**
 * Outcome of an unlock request.
 *
 * - `succeeded`: the device or its cloud confirmed the action.
 * - `failed`: the provider reported a definite failure; the door did not open.
 * - `unknown`: no confirmation arrived in time. The door may or may not have
 *   opened. Hapu never retries a physical action on its own.
 * - `pending`: still waiting for the provider; poll the command.
 */
export const UNLOCK_OUTCOMES = ['pending', 'succeeded', 'failed', 'unknown'] as const;
export type UnlockOutcome = (typeof UNLOCK_OUTCOMES)[number];

export interface GuestUnlockResult {
  commandId: Id;
  outcome: UnlockOutcome;
  /** Localised guidance for the outcome. */
  message: string;
  simulated: boolean;
  /** Earliest time the guest may try again. */
  retryAfter: IsoDateTime | null;
}

/** Header carrying the client-generated idempotency key of an unlock request. */
export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';
export const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

export interface GuestPinReveal {
  accessPointId: Id;
  pin: string;
  validFrom: IsoDateTime;
  validUntil: IsoDateTime;
  /** Localised instructions, e.g. "Type the code, then press ✓". */
  instructions: string;
  simulated: boolean;
}
