import type {
  GuestAccess,
  GuestAccessPoint,
  GuestCheckIn,
  GuestPerson,
  GuestSession,
  GuestStay,
} from '@hapu/guest-contracts';

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

/**
 * A stay in Tirana (UTC+2 in July), checked in, doors not open yet. Every
 * name, number and address in test data is obviously fictional (Ana Demo,
 * DEMO123, example.com, +355 69 000 000x).
 */
export function makeStay(overrides: Partial<GuestStay> = {}): GuestStay {
  return {
    reference: 'HP-7K2M',
    property: {
      name: 'Villa Demo',
      unitName: 'Apartment 2',
      address: {
        line1: 'Rruga e Durrësit 12',
        line2: null,
        city: 'Tiranë',
        postalCode: '1001',
        country: 'AL',
      },
      timezone: 'Europe/Tirane',
      location: { lat: 41.3275, lng: 19.8187 },
      coverImageUrl: null,
    },
    leadGuestFirstName: 'Ana',
    arrival: '2026-07-12',
    departure: '2026-07-15',
    checkInFrom: '14:00',
    checkOutUntil: '11:00',
    checkInAt: '2026-07-12T12:00:00.000Z',
    checkOutAt: '2026-07-15T09:00:00.000Z',
    nights: 3,
    guests: { adults: 2, children: 1 },
    status: 'upcoming',
    checkIn: { status: 'in_progress', actionRequired: true, guestsComplete: 1, guestsRequired: 3 },
    access: { state: 'awaiting_check_in', availableFrom: '2026-07-12T12:00:00.000Z' },
    steps: [
      { key: 'check_in', state: 'current' },
      { key: 'approval', state: 'upcoming' },
      { key: 'access', state: 'upcoming' },
      { key: 'stay', state: 'upcoming' },
      { key: 'check_out', state: 'upcoming' },
    ],
    hostContact: {
      name: 'Demo Host',
      phone: '+355 69 000 0001',
      email: 'host@example.com',
      whatsapp: '+355690000001',
      availability: '08:00–22:00',
    },
    emergency: { number: '112', notes: '' },
    hasServices: false,
    simulatedAccess: false,
    ...overrides,
  };
}

export function makeSession(overrides: Partial<GuestSession> = {}): GuestSession {
  return {
    expiresAt: '2026-07-16T09:00:00.000Z',
    language: 'en',
    availableLanguages: ['en', 'sq'],
    ...overrides,
  };
}

export function makePerson(overrides: Partial<GuestPerson> = {}): GuestPerson {
  return {
    id: 'g1',
    isLead: true,
    category: 'adult',
    data: {},
    fields: [
      { key: 'firstName', input: 'text', required: true },
      { key: 'lastName', input: 'text', required: true },
      { key: 'dateOfBirth', input: 'date', required: true },
      { key: 'nationality', input: 'country', required: true },
      { key: 'documentType', input: 'select', required: true, options: ['passport', 'id_card'] },
      { key: 'documentNumber', input: 'text', required: true, maxLength: 20 },
    ],
    missingFields: [
      'firstName',
      'lastName',
      'dateOfBirth',
      'nationality',
      'documentType',
      'documentNumber',
    ],
    documents: [],
    documentPolicy: 'not_collected',
    complete: false,
    identityStatus: 'not_provided',
    ...overrides,
  };
}

export function makeCheckIn(overrides: Partial<GuestCheckIn> = {}): GuestCheckIn {
  return {
    status: 'in_progress',
    editable: true,
    hostMessage: null,
    expectedGuests: { adults: 2, children: 0 },
    maxGuests: 4,
    guests: [makePerson()],
    registrationScope: 'all_guests',
    consents: [
      {
        key: 'privacy_notice',
        required: true,
        text: 'I have read the privacy notice.',
        url: 'https://host.example/privacy',
      },
      { key: 'house_rules', required: false, text: 'I accept the house rules.', url: null },
    ],
    purposeNotice: 'Registration of guests is required by law.',
    controllerName: 'Villa Demo sh.p.k.',
    retentionNotice: 'Kept for 5 years after departure.',
    submittedAt: null,
    arrivalTime: null,
    ...overrides,
  };
}

export function makeDoor(overrides: DeepPartial<GuestAccessPoint> = {}): GuestAccessPoint {
  return {
    id: 'door-1',
    name: 'Main entrance',
    kind: 'building_entrance',
    method: 'remote_unlock',
    state: 'available',
    availableFrom: '2026-07-12T12:00:00.000Z',
    availableUntil: '2026-07-15T09:00:00.000Z',
    instructions: 'The entrance is on the left of the café.',
    troubleshooting: 'Push firmly after the click.',
    pinAvailable: false,
    simulated: false,
    ...(overrides as Partial<GuestAccessPoint>),
  };
}

export function makeAccess(overrides: Partial<GuestAccess> = {}): GuestAccess {
  return {
    verification: { required: false, verified: false, destination: null },
    accessPoints: [makeDoor()],
    checkInTime: '2026-07-12T12:00:00.000Z',
    checkOutTime: '2026-07-15T09:00:00.000Z',
    ...overrides,
  };
}

/** Lets pending promises and the next render settle. */
export async function settle(fixture: { whenStable(): Promise<unknown> }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

/** Visible text of an element with whitespace collapsed. */
export function text(element: Element | null | undefined): string {
  return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}
