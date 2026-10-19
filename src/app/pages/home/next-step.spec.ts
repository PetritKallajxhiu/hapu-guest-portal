import {
  CHECK_IN_STATUSES,
  type CheckInStatus,
  GUEST_ACCESS_STATES,
  type GuestAccessState,
} from '@hapu/guest-contracts';
import { makeStay } from '../../../testing/fixtures';
import { NEXT_STEP_LINKS, nextStep } from './next-step';

function stay(
  status: CheckInStatus,
  access: GuestAccessState | 'none',
  actionRequired = status === 'invited' ||
    status === 'in_progress' ||
    status === 'changes_requested',
) {
  return makeStay({
    checkIn: { status, actionRequired, guestsComplete: 1, guestsRequired: 2 },
    access: { state: access, availableFrom: '2026-07-12T12:00:00.000Z' },
  });
}

describe('nextStep', () => {
  it('asks to complete check-in while it is open and unfinished', () => {
    for (const status of ['not_started', 'invited', 'in_progress'] as const) {
      expect(nextStep(stay(status, 'awaiting_check_in'))).toEqual({
        kind: 'check_in',
        done: 1,
        total: 2,
      });
    }
  });

  it('puts the host’s requested changes, a refusal and the review first', () => {
    expect(nextStep(stay('changes_requested', 'available')).kind).toBe('changes_requested');
    expect(nextStep(stay('rejected', 'available')).kind).toBe('rejected');
    expect(nextStep(stay('submitted', 'awaiting_approval'))).toEqual({
      kind: 'reviewing',
      accessFrom: '2026-07-12T12:00:00.000Z',
    });
  });

  it('offers to open doors only when the API says a door is available', () => {
    expect(nextStep(stay('approved', 'available')).kind).toBe('open');
    for (const state of GUEST_ACCESS_STATES.filter((s) => s !== 'available')) {
      expect(nextStep(stay('approved', state)).kind).not.toBe('open');
    }
    expect(nextStep(stay('in_progress', 'available')).kind).toBe('check_in');
  });

  it('has a step for every access state once checked in', () => {
    const expected: Record<GuestAccessState | 'none', string> = {
      available: 'open',
      not_yet_available: 'not_yet',
      awaiting_check_in: 'check_in',
      awaiting_approval: 'reviewing',
      provisioning: 'provisioning',
      expired: 'ended',
      revoked: 'revoked',
      device_offline: 'unavailable',
      unavailable: 'unavailable',
      none: 'no_doors',
    };
    for (const [state, kind] of Object.entries(expected)) {
      expect(nextStep(stay('approved', state as GuestAccessState))).toMatchObject({ kind });
    }
  });

  it('has a step for every check-in status', () => {
    for (const status of CHECK_IN_STATUSES) {
      expect(nextStep(stay(status, 'not_yet_available')).kind).toBeTruthy();
    }
  });

  it('says a cancelled or finished stay is over before anything else', () => {
    expect(nextStep(makeStay({ status: 'cancelled' })).kind).toBe('cancelled');
    expect(nextStep(makeStay({ status: 'departed' })).kind).toBe('departed');
  });

  it('links each action somewhere real', () => {
    for (const link of Object.values(NEXT_STEP_LINKS)) {
      expect(['check-in', 'access', 'guide', 'help']).toContain(link);
    }
  });
});
