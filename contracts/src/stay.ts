import type { GuestAccessState } from './access.js';
import type { CheckInStatus } from './check-in.js';
import type { CountryCode, Id, IsoDate, IsoDateTime, LanguageCode, LocalTime } from './common.js';

/** Exchanges the secret from a guest link for a guest session cookie. */
export interface CreateGuestSessionRequest {
  token: string;
  /** Language the guest picked or the browser prefers; optional. */
  language?: LanguageCode;
}

export interface GuestSession {
  expiresAt: IsoDateTime;
  language: LanguageCode;
  /** Languages the host has filled content in, the session language first. */
  availableLanguages: LanguageCode[];
}

/** One step of the guest journey shown as a progress list. */
export const GUEST_STEP_KEYS = ['check_in', 'approval', 'access', 'stay', 'check_out'] as const;
export type GuestStepKey = (typeof GUEST_STEP_KEYS)[number];

export const GUEST_STEP_STATES = ['done', 'current', 'upcoming', 'blocked', 'skipped'] as const;
export type GuestStepState = (typeof GUEST_STEP_STATES)[number];

export interface GuestStep {
  key: GuestStepKey;
  state: GuestStepState;
}

export interface GuestHostContact {
  name: string;
  phone: string | null;
  email: string | null;
  /** E.164 number for a wa.me link, when the host uses WhatsApp. */
  whatsapp: string | null;
  /** When the host answers, already localised, e.g. "08:00–22:00". */
  availability: string | null;
}

export interface GuestStay {
  /** Short reference the guest can quote to the host, e.g. `HP-7K2M`. Not an internal id. */
  reference: string;
  property: {
    name: string;
    unitName: string | null;
    address: {
      line1: string;
      line2: string | null;
      city: string;
      postalCode: string | null;
      country: CountryCode;
    };
    timezone: string;
    /** `geo:` coordinates for map links, when the host provided them. */
    location: { lat: number; lng: number } | null;
    coverImageUrl: string | null;
  };
  leadGuestFirstName: string | null;
  arrival: IsoDate;
  departure: IsoDate;
  checkInFrom: LocalTime;
  checkOutUntil: LocalTime;
  /** Instants of the above in UTC, for countdowns. */
  checkInAt: IsoDateTime;
  checkOutAt: IsoDateTime;
  nights: number;
  guests: { adults: number; children: number };
  status: 'upcoming' | 'in_house' | 'departed' | 'cancelled';
  checkIn: {
    status: CheckInStatus;
    /** Whether the guest still has something to do. */
    actionRequired: boolean;
    guestsComplete: number;
    guestsRequired: number;
  };
  access: {
    /** Best state over all doors; drives the main call to action. */
    state: GuestAccessState | 'none';
    availableFrom: IsoDateTime | null;
  };
  steps: GuestStep[];
  hostContact: GuestHostContact;
  emergency: { number: string; notes: string };
  hasServices: boolean;
  /** True when at least one door is a development simulator. */
  simulatedAccess: boolean;
}

/** Digital concierge content resolved to the session language. */
export const CONCIERGE_SECTION_KEYS = [
  'arrival',
  'wifi',
  'house_rules',
  'checkout',
  'recommendations',
  'transport',
  'emergency',
  'appliances',
  'parking',
  'waste',
] as const;
export type ConciergeSectionKey = (typeof CONCIERGE_SECTION_KEYS)[number];

export interface GuestConciergeSection {
  key: ConciergeSectionKey;
  title: string;
  /** Plain text with line breaks; the portal renders it as text, never HTML. */
  body: string;
}

export interface GuestRecommendation {
  id: Id;
  name: string;
  category: 'food' | 'drinks' | 'sight' | 'beach' | 'shopping' | 'health' | 'transport' | 'other';
  description: string;
  address: string | null;
  url: string | null;
  location: { lat: number; lng: number } | null;
}

/**
 * Why private guide content is withheld from this session: the check-in is
 * not accepted yet (`approval`), the property asks for the emailed code and
 * this browser has not confirmed it (`verification`), the stay's door
 * access has ended or was revoked (`access_ended`), or the stay's door
 * access could not be checked just now (`unavailable`; asking again later
 * may show it).
 */
export const GUEST_GUIDE_HIDDEN_REASONS = [
  'approval',
  'verification',
  'access_ended',
  'unavailable',
] as const;
export type GuestGuideHiddenReason = (typeof GUEST_GUIDE_HIDDEN_REASONS)[number];

export interface GuestConcierge {
  welcome: string;
  sections: GuestConciergeSection[];
  wifi: {
    network: string;
    password: string | null;
    notes: string;
  } | null;
  recommendations: GuestRecommendation[];
  /**
   * Sections (and `wifi`) the host marked private and this session may not
   * see yet: they open with the check-in's approval, on a verified browser
   * where the property asks for it, and only while the stay's door access lasts.
   */
  hiddenUntilApproval: ConciergeSectionKey[];
  /** Why `hiddenUntilApproval` is not empty; `null` (or absent, from older servers) otherwise. */
  hiddenReason?: GuestGuideHiddenReason | null;
}

export const SERVICE_PRICING = ['free', 'fixed', 'per_night', 'per_person', 'on_request'] as const;
export type ServicePricing = (typeof SERVICE_PRICING)[number];

export interface GuestService {
  id: Id;
  name: string;
  description: string;
  pricing: ServicePricing;
  /** Minor units (cents) in `currency`, null when free or on request. */
  priceMinor: number | null;
  currency: string;
  /** Payment happens with the host; Hapu does not take payments. */
  paymentNote: string;
  requiresDate: boolean;
  requests: GuestServiceRequest[];
}

export const SERVICE_REQUEST_STATUSES = [
  'requested',
  'confirmed',
  'declined',
  'cancelled',
] as const;
export type ServiceRequestStatus = (typeof SERVICE_REQUEST_STATUSES)[number];

export interface GuestServiceRequest {
  id: Id;
  status: ServiceRequestStatus;
  quantity: number;
  date: IsoDate | null;
  note: string | null;
  createdAt: IsoDateTime;
}

export interface CreateServiceRequestBody {
  quantity: number;
  date?: IsoDate | null;
  note?: string | null;
}

export const SERVICE_REQUEST_NOTE_MAX_LENGTH = 500;
