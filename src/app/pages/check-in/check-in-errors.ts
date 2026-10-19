import type { FieldError } from '@hapu/guest-contracts';

export interface CheckInErrors {
  /** Field errors per guest id, with `field` reduced to the guest's own field key. */
  readonly byGuest: ReadonlyMap<string, readonly FieldError[]>;
  /** Errors about the check-in itself (consents, arrival time) or unknown guests. */
  readonly other: readonly FieldError[];
}

/** `data.firstName` → `firstName`: update responses name fields inside the request's `data`. */
export function guestFieldPath(field: string): string {
  return field.startsWith('data.') ? field.slice('data.'.length) : field;
}

/**
 * Maps the API's 422 field paths back to guests: submitting answers
 * `guests.<guestId>.<field>` (sometimes `guests.<guestId>.data.<field>`), so
 * each message can be shown on the right guest's form.
 */
export function splitCheckInErrors(
  errors: readonly FieldError[],
  guestIds: readonly string[],
): CheckInErrors {
  const known = new Set(guestIds);
  const byGuest = new Map<string, FieldError[]>();
  const other: FieldError[] = [];
  for (const error of errors) {
    const match = /^guests\.([^.]+)\.(.+)$/.exec(error.field);
    const guestId = match?.[1];
    const field = match?.[2];
    if (!guestId || !field || !known.has(guestId)) {
      other.push(error);
      continue;
    }
    const list = byGuest.get(guestId) ?? [];
    list.push({ field: guestFieldPath(field), message: error.message });
    byGuest.set(guestId, list);
  }
  return { byGuest, other };
}
