import { signal } from '@angular/core';
import type { ErrorCode, GuestUnlockResult, IsoDateTime } from '@hapu/guest-contracts';
import { type ApiError, toApiError } from '../../core/api/api';
import { errorTextKey } from '../../core/api/error-text';
import type { GuestApi } from '../../core/api/guest-api';
import { newIdempotencyKey } from '../../core/api/idempotency';
import type { TranslationKey } from '../../core/i18n/i18n';

/**
 * What the guest sees after pressing "Open". Only `succeeded` says the door
 * is unlocked, and only when the lock (or its cloud) confirmed it.
 */
export type UnlockView =
  | { readonly phase: 'idle' }
  | { readonly phase: 'sending' }
  | {
      readonly phase: 'succeeded' | 'unknown';
      readonly simulated: boolean;
      readonly retryAfter: IsoDateTime | null;
    }
  | {
      /** The lock reported a definite failure; `message` is the API's guidance. */
      readonly phase: 'failed';
      readonly message: string | null;
      readonly simulated: boolean;
      readonly retryAfter: IsoDateTime | null;
    }
  | {
      /** The API refused before contacting the lock (offline, not allowed now, too many tries). */
      readonly phase: 'refused';
      readonly reason: TranslationKey;
      /** The refusal means the door's state on screen is out of date: reload the doors. */
      readonly stale: boolean;
      readonly retryAfter: IsoDateTime | null;
    };

/**
 * Waits between checks of a pending command: about 20 seconds in all, then
 * the outcome is reported as unconfirmed. Bounded, so a slow lock never turns
 * into an endless polling loop.
 */
export const POLL_DELAYS_MS: readonly number[] = [1000, 1500, 2000, 3000, 3000, 4000, 5000];

/**
 * Answers that mean the API decided before any command reached the lock, so
 * the door certainly did not open. Anything else (no answer, a timeout, a
 * server or provider error) leaves the door's state unknown.
 */
const REFUSED: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  'device_offline',
  'device_busy',
  'conflict',
  'unlock_rate_limited',
  'rate_limited',
  'access_not_available',
  'access_not_yet_active',
  'access_expired',
  'access_revoked',
  'check_in_required',
  'approval_required',
  'verification_required',
  'capability_not_supported',
  'integration_disabled',
  'simulator_only',
  'forbidden',
  'not_found',
  'validation_failed',
  'csrf_invalid',
  'unauthenticated',
  'guest_session_expired',
  'guest_link_revoked',
  'guest_link_expired',
  'guest_link_invalid',
]);

/** Refusals that mean the door changed since the page loaded (offline lock, ended grant, new step-up). */
const STALE: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  'device_offline',
  'access_not_available',
  'access_not_yet_active',
  'access_expired',
  'access_revoked',
  'check_in_required',
  'approval_required',
  'verification_required',
  'capability_not_supported',
  'integration_disabled',
  'not_found',
]);

export function viewForError(error: ApiError): UnlockView {
  if (!error.network && REFUSED.has(error.code)) {
    const reason: TranslationKey =
      error.code === 'conflict' ? 'errors.deviceBusy' : errorTextKey(error);
    return { phase: 'refused', reason, stale: STALE.has(error.code), retryAfter: null };
  }
  return { phase: 'unknown', simulated: false, retryAfter: null };
}

export function viewForResult(result: GuestUnlockResult): UnlockView {
  const { simulated, retryAfter } = result;
  switch (result.outcome) {
    case 'succeeded':
      return { phase: 'succeeded', simulated, retryAfter };
    case 'failed':
      return { phase: 'failed', message: result.message?.trim() || null, simulated, retryAfter };
    // Still pending after the last check: never shown as success.
    case 'pending':
    case 'unknown':
      return { phase: 'unknown', simulated, retryAfter };
  }
}

export interface UnlockDependencies {
  readonly api: Pick<GuestApi, 'unlock' | 'command'>;
  readonly newKey?: () => string;
  readonly sleep?: (ms: number) => Promise<void>;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * One door's "Open" button. Each press is a new command with a new
 * idempotency key; a press while a command is in flight is ignored. A pending
 * command is checked a bounded number of times; Hapu never re-sends a
 * physical action on its own.
 */
export class DoorUnlock {
  private readonly current = signal<UnlockView>({ phase: 'idle' });
  private readonly newKey: () => string;
  private readonly sleep: (ms: number) => Promise<void>;
  private stopped = false;

  readonly view = this.current.asReadonly();

  constructor(
    private readonly accessPointId: string,
    private readonly deps: UnlockDependencies,
  ) {
    this.newKey = deps.newKey ?? newIdempotencyKey;
    this.sleep = deps.sleep ?? wait;
  }

  get busy(): boolean {
    return this.current().phase === 'sending';
  }

  async open(): Promise<void> {
    if (this.busy || this.stopped) return;
    this.current.set({ phase: 'sending' });
    let result: GuestUnlockResult;
    try {
      result = await this.deps.api.unlock(this.accessPointId, this.newKey());
    } catch (error) {
      if (!this.stopped) this.current.set(viewForError(toApiError(error)));
      return;
    }
    for (const delay of POLL_DELAYS_MS) {
      if (result.outcome !== 'pending') break;
      await this.sleep(delay);
      if (this.stopped) return;
      try {
        result = await this.deps.api.command(result.commandId);
      } catch {
        // A missed check is not an outcome: keep checking until the schedule ends.
      }
    }
    if (!this.stopped) this.current.set(viewForResult(result));
  }

  /** Clears an outcome so it is not shown again (e.g. after the guest dismissed it). */
  reset(): void {
    if (!this.busy) this.current.set({ phase: 'idle' });
  }

  /** Stops checking a pending command when the page goes away. */
  stop(): void {
    this.stopped = true;
  }
}
