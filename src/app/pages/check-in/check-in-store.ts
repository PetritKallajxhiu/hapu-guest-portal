import { effect, inject, Service, signal } from '@angular/core';
import type { FieldError, GuestCheckIn, GuestPerson } from '@hapu/guest-contracts';
import { GuestApi } from '../../core/api/guest-api';
import { Remote } from '../../core/api/remote';
import { GuestSessionState } from '../../core/session/session-state';

/**
 * The check-in while the guest is in `/stay/check-in`. Every mutation
 * answers with the whole check-in, which replaces the local copy, so the
 * screens always show what the API stored. Provided by the check-in routes
 * (the overview reloads it each time the guest opens the section) and kept
 * in memory only: it is cleared as soon as the session ends, because it
 * holds every guest's identity data.
 */
@Service({ autoProvided: false })
export class CheckInStore {
  private readonly api = inject(GuestApi);

  readonly checkIn = new Remote(() => this.api.checkIn());
  /** Field errors from a refused submit, waiting to be shown on each guest's form. */
  private readonly pending = signal<ReadonlyMap<string, readonly FieldError[]>>(new Map());

  readonly pendingErrors = this.pending.asReadonly();

  constructor() {
    const session = inject(GuestSessionState);
    effect(() => {
      if (!session.problem()) return;
      this.checkIn.clear();
      this.pending.set(new Map());
    });
  }

  set(checkIn: GuestCheckIn): void {
    this.checkIn.set(checkIn);
  }

  guest(guestId: string): GuestPerson | null {
    return this.checkIn.value()?.guests.find((g) => g.id === guestId) ?? null;
  }

  /** Guests in display order: the main guest first, then in the order they were added. */
  guests(): readonly GuestPerson[] {
    const guests = this.checkIn.value()?.guests ?? [];
    return [...guests.filter((g) => g.isLead), ...guests.filter((g) => !g.isLead)];
  }

  /** The first guest still missing something, after `afterId` when given. */
  nextIncomplete(afterId?: string): GuestPerson | null {
    const guests = this.guests();
    const start = afterId ? guests.findIndex((g) => g.id === afterId) + 1 : 0;
    return (
      [...guests.slice(start), ...guests.slice(0, start)].find(
        (g) => !g.complete && g.id !== afterId,
      ) ?? null
    );
  }

  /**
   * How many guests must be registered: the main guest only, or everyone the
   * booking is for (never more than the property allows).
   */
  requiredGuests(): number {
    const checkIn = this.checkIn.value();
    if (!checkIn) return 0;
    if (checkIn.registrationScope === 'lead_guest') return 1;
    const expected = checkIn.expectedGuests.adults + checkIn.expectedGuests.children;
    return Math.min(Math.max(checkIn.guests.length, expected), checkIn.maxGuests);
  }

  /** Loads unless already loaded, for pages opened directly (a reload on a guest's form). */
  ensureLoaded(): void {
    if (!this.checkIn.value() && !this.checkIn.loading()) void this.checkIn.load();
  }

  setPendingErrors(errors: ReadonlyMap<string, readonly FieldError[]>): void {
    this.pending.set(errors);
  }

  /** Hands a guest's submit errors to their form once. */
  takePendingErrors(guestId: string): readonly FieldError[] {
    const errors = this.pending().get(guestId) ?? [];
    if (errors.length) {
      const rest = new Map(this.pending());
      rest.delete(guestId);
      this.pending.set(rest);
    }
    return errors;
  }
}
