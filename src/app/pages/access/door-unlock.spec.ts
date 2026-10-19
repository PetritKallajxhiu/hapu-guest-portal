import type { GuestUnlockResult } from '@hapu/guest-contracts';
import { ApiError } from '../../core/api/api';
import { DoorUnlock, POLL_DELAYS_MS } from './door-unlock';

function result(outcome: GuestUnlockResult['outcome'], extra: Partial<GuestUnlockResult> = {}) {
  return {
    commandId: 'cmd-1',
    outcome,
    message: '',
    simulated: false,
    retryAfter: null,
    ...extra,
  } satisfies GuestUnlockResult;
}

function setup() {
  const api = { unlock: vi.fn(), command: vi.fn() };
  let key = 0;
  const sleep = vi.fn((_ms: number) => Promise.resolve());
  const door = new DoorUnlock('door-1', { api, newKey: () => `key-${++key}`, sleep });
  return { api, sleep, door };
}

describe('DoorUnlock', () => {
  it('reports success only when the lock confirmed it', async () => {
    const { api, door } = setup();
    api.unlock.mockResolvedValue(result('succeeded'));
    await door.open();
    expect(door.view()).toEqual({ phase: 'succeeded', simulated: false, retryAfter: null });
  });

  it('sends a new idempotency key for every tap', async () => {
    const { api, door } = setup();
    api.unlock.mockResolvedValue(result('succeeded'));
    await door.open();
    await door.open();
    expect(api.unlock.mock.calls).toEqual([
      ['door-1', 'key-1'],
      ['door-1', 'key-2'],
    ]);
  });

  it('ignores taps while a command is in flight', async () => {
    const { api, door } = setup();
    let resolve!: (value: GuestUnlockResult) => void;
    api.unlock.mockReturnValue(new Promise((r) => (resolve = r)));
    const first = door.open();
    expect(door.view().phase).toBe('sending');
    await door.open();
    await door.open();
    resolve(result('succeeded'));
    await first;
    expect(api.unlock).toHaveBeenCalledOnce();
  });

  it('checks a pending command a bounded number of times, then says it is unconfirmed', async () => {
    const { api, sleep, door } = setup();
    api.unlock.mockResolvedValue(result('pending'));
    api.command.mockResolvedValue(result('pending'));
    await door.open();
    expect(api.command).toHaveBeenCalledTimes(POLL_DELAYS_MS.length);
    expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([...POLL_DELAYS_MS]);
    expect(door.view().phase).toBe('unknown');
    // The physical action is never re-sent on the guest's behalf.
    expect(api.unlock).toHaveBeenCalledOnce();
  });

  it('stops checking as soon as the command settles', async () => {
    const { api, door } = setup();
    api.unlock.mockResolvedValue(result('pending'));
    api.command.mockResolvedValueOnce(result('pending')).mockResolvedValueOnce(result('succeeded'));
    await door.open();
    expect(api.command).toHaveBeenCalledTimes(2);
    expect(door.view().phase).toBe('succeeded');
  });

  it('keeps checking through a missed check', async () => {
    const { api, door } = setup();
    api.unlock.mockResolvedValue(result('pending'));
    api.command
      .mockRejectedValueOnce(new ApiError(0, 'internal_error', 'offline'))
      .mockResolvedValueOnce(result('failed', { message: 'The lock is jammed.' }));
    await door.open();
    expect(door.view()).toEqual({
      phase: 'failed',
      message: 'The lock is jammed.',
      simulated: false,
      retryAfter: null,
    });
  });

  it('never shows an unknown outcome as success', async () => {
    const { api, door } = setup();
    api.unlock.mockResolvedValue(result('unknown', { simulated: true }));
    await door.open();
    expect(door.view()).toEqual({ phase: 'unknown', simulated: true, retryAfter: null });
  });

  it('treats a lost connection as unconfirmed: the command may have reached the lock', async () => {
    const { api, door } = setup();
    api.unlock.mockRejectedValue(new ApiError(0, 'internal_error', 'timeout'));
    await door.open();
    expect(door.view().phase).toBe('unknown');
  });

  it('treats provider and server errors as unconfirmed', async () => {
    const { api, door } = setup();
    api.unlock.mockRejectedValue(new ApiError(502, 'provider_error', 'upstream'));
    await door.open();
    expect(door.view().phase).toBe('unknown');
  });

  it('says plainly why the API refused before contacting the lock', async () => {
    const { api, door } = setup();
    api.unlock.mockRejectedValueOnce(new ApiError(409, 'device_offline', 'offline'));
    await door.open();
    expect(door.view()).toEqual({
      phase: 'refused',
      reason: 'errors.deviceOffline',
      stale: true,
      retryAfter: null,
    });

    api.unlock.mockRejectedValueOnce(new ApiError(429, 'unlock_rate_limited', 'slow'));
    await door.open();
    expect(door.view()).toMatchObject({
      phase: 'refused',
      reason: 'errors.unlockRateLimited',
      stale: false,
    });
  });

  it('passes on when the guest may try again', async () => {
    const { api, door } = setup();
    api.unlock.mockResolvedValue(result('succeeded', { retryAfter: '2026-07-12T12:00:30.000Z' }));
    await door.open();
    expect(door.view()).toMatchObject({ retryAfter: '2026-07-12T12:00:30.000Z' });
  });

  it('stops checking when the page goes away', async () => {
    const { api, sleep, door } = setup();
    api.unlock.mockResolvedValue(result('pending'));
    sleep.mockImplementationOnce((_ms: number) => {
      door.stop();
      return Promise.resolve();
    });
    await door.open();
    expect(api.command).not.toHaveBeenCalled();
  });
});
