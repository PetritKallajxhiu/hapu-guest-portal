import type { CountryCode, Id, IsoDate, IsoDateTime, LanguageCode } from './common.js';

/**
 * Check-in of a reservation, as a whole.
 *
 * - `not_started`: no guest link has been issued yet.
 * - `invited`: a link exists; the guest has not opened it.
 * - `in_progress`: the guest opened the link or saved data.
 * - `submitted`: the guest submitted everything the property requires.
 * - `changes_requested`: the host asked the guest to correct something.
 * - `approved`: the host (or an approval-free policy) accepted the check-in.
 * - `rejected`: the host refused the check-in; access stays closed.
 *
 * Submitting data never approves a check-in by itself, and approval is not proof
 * of identity: identity has its own per-guest status ({@link IdentityStatus}).
 */
export const CHECK_IN_STATUSES = [
  'not_started',
  'invited',
  'in_progress',
  'submitted',
  'changes_requested',
  'approved',
  'rejected',
] as const;
export type CheckInStatus = (typeof CHECK_IN_STATUSES)[number];

/** Statuses in which the guest may still edit and submit their data. */
export const GUEST_EDITABLE_CHECK_IN_STATUSES: readonly CheckInStatus[] = [
  'invited',
  'in_progress',
  'changes_requested',
];

/**
 * Identity of one guest.
 *
 * - `not_provided`: no identity data or document yet.
 * - `submitted`: the guest provided data (and images, if required). Not verified.
 * - `verified`: a member checked the document against the data (and, where the
 *   method says so, against the person), or an automated check passed.
 * - `rejected`: the document or data was not accepted.
 */
export const IDENTITY_STATUSES = ['not_provided', 'submitted', 'verified', 'rejected'] as const;
export type IdentityStatus = (typeof IDENTITY_STATUSES)[number];

export const IDENTITY_VERIFICATION_METHODS = [
  /** A member compared the uploaded document with the typed data. Does not prove the uploader is the holder. */
  'document_review',
  /** A member saw the guest and the original document in person. */
  'in_person',
  /** A third-party verification service reported a pass (not available in the MVP). */
  'automated',
] as const;
export type IdentityVerificationMethod = (typeof IDENTITY_VERIFICATION_METHODS)[number];

export const DOCUMENT_TYPES = [
  'passport',
  'id_card',
  'residence_permit',
  'driving_licence',
  'other',
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_SIDES = ['front', 'back', 'photo_page'] as const;
export type DocumentSide = (typeof DOCUMENT_SIDES)[number];

export const SEXES = ['female', 'male', 'unspecified'] as const;
export type Sex = (typeof SEXES)[number];

export const GUEST_CATEGORIES = ['adult', 'child'] as const;
export type GuestCategory = (typeof GUEST_CATEGORIES)[number];

/**
 * Every personal-data field a jurisdiction may ask for. Which are required,
 * optional or not collected at all is decided per jurisdiction and property;
 * the API sends the result in {@link GuestFormField} so the portal never
 * duplicates those rules.
 */
export const GUEST_FIELD_KEYS = [
  'firstName',
  'lastName',
  'sex',
  'dateOfBirth',
  'placeOfBirth',
  'nationality',
  'documentType',
  'documentNumber',
  'documentIssuingCountry',
  'documentIssueDate',
  'documentExpiryDate',
  'residenceCountry',
  'residenceCity',
  'residenceAddress',
  /** Visa or residence-permit number, for guests who needed one to enter (e.g. Albania, Law 79/2021). */
  'visaNumber',
  'visaIssueDate',
  /** Date and border crossing point of entry into the country. */
  'entryDate',
  'entryPlace',
  'email',
  'phone',
] as const;
export type GuestFieldKey = (typeof GUEST_FIELD_KEYS)[number];

export const GUEST_FIELD_INPUTS = ['text', 'date', 'country', 'select', 'email', 'tel'] as const;
export type GuestFieldInput = (typeof GUEST_FIELD_INPUTS)[number];

export interface GuestFormField {
  key: GuestFieldKey;
  input: GuestFieldInput;
  required: boolean;
  maxLength?: number;
  /** For `select` inputs. Labels are translated by the portal from the value. */
  options?: string[];
  /**
   * Set on fields asked only of foreign guests while the guest's nationality is
   * unknown or another country: guests with this nationality (the property's
   * country) are not asked for them, so the form hides them once the guest
   * chooses it. The API drops them when they are sent anyway.
   */
  notForNationality?: CountryCode;
}

/** Values a guest typed for one person. Absent keys were not filled in. */
export interface GuestPersonalData {
  firstName?: string;
  lastName?: string;
  sex?: Sex;
  dateOfBirth?: IsoDate;
  placeOfBirth?: string;
  nationality?: CountryCode;
  documentType?: DocumentType;
  documentNumber?: string;
  documentIssuingCountry?: CountryCode;
  documentIssueDate?: IsoDate;
  documentExpiryDate?: IsoDate;
  residenceCountry?: CountryCode;
  residenceCity?: string;
  residenceAddress?: string;
  visaNumber?: string;
  visaIssueDate?: IsoDate;
  entryDate?: IsoDate;
  entryPlace?: string;
  email?: string;
  phone?: string;
}

export const GUEST_TEXT_MAX_LENGTH = 120;
export const GUEST_ADDRESS_MAX_LENGTH = 200;
export const GUEST_EMAIL_MAX_LENGTH = 254;
export const GUEST_PHONE_MAX_LENGTH = 32;

/** Accepted upload types and size for identity-document images. */
export const DOCUMENT_UPLOAD_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const DOCUMENT_UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
export const DOCUMENTS_PER_GUEST_MAX = 3;

/** Whether the property collects document images, after applying the jurisdiction's rules. */
export const DOCUMENT_IMAGE_POLICIES = ['not_collected', 'optional', 'required'] as const;
export type DocumentImagePolicy = (typeof DOCUMENT_IMAGE_POLICIES)[number];

export interface GuestDocumentImage {
  id: Id;
  side: DocumentSide;
  uploadedAt: IsoDateTime;
}

/** One person on the reservation, as the guest sees them. */
export interface GuestPerson {
  id: Id;
  isLead: boolean;
  category: GuestCategory;
  data: GuestPersonalData;
  /** Fields to show for this person, in display order. */
  fields: GuestFormField[];
  /** Required fields that are still empty. */
  missingFields: GuestFieldKey[];
  documents: GuestDocumentImage[];
  documentPolicy: DocumentImagePolicy;
  /** True when every required field and image is present. */
  complete: boolean;
  identityStatus: IdentityStatus;
}

/** Consent and notice texts the guest must see before submitting. */
export interface GuestConsentRequirement {
  key: 'privacy_notice' | 'house_rules' | 'data_accuracy';
  required: boolean;
  /** Already resolved to the session language. */
  text: string;
  /** Link to the full text, e.g. the host's privacy notice. */
  url: string | null;
}

/** Keys of {@link GuestConsentRequirement}, in the order they are shown. */
export const GUEST_CONSENT_KEYS = ['privacy_notice', 'house_rules', 'data_accuracy'] as const;
export type GuestConsentKey = (typeof GUEST_CONSENT_KEYS)[number];

export interface GuestCheckIn {
  status: CheckInStatus;
  editable: boolean;
  /** Message from the host when changes were requested or the check-in was rejected. */
  hostMessage: string | null;
  expectedGuests: { adults: number; children: number };
  maxGuests: number;
  guests: GuestPerson[];
  /** Whether everyone staying must be registered, or only the lead guest. */
  registrationScope: 'all_guests' | 'lead_guest';
  consents: GuestConsentRequirement[];
  /** Short explanation of why the data is collected, already localised. */
  purposeNotice: string;
  /** Who processes the data (the accommodation provider) and how long it is kept. */
  controllerName: string;
  retentionNotice: string;
  submittedAt: IsoDateTime | null;
  arrivalTime: string | null;
}

export interface AddGuestRequest {
  category: GuestCategory;
}

/**
 * Saves some of one person's fields. Keys present in `data` are set; an empty
 * string clears that field; absent keys keep their stored value. Fields that are
 * no longer collected (for example foreign-guest fields after the nationality
 * changed to the property's country) are dropped.
 */
export interface UpdateGuestRequest {
  category?: GuestCategory;
  data: GuestPersonalData;
}

export interface SubmitCheckInRequest {
  /** Keys of the accepted {@link GuestConsentRequirement}s. */
  acceptedConsents: GuestConsentRequirement['key'][];
  /** Expected arrival time `HH:mm`, optional. */
  arrivalTime?: string | null;
}

/** Values guests choose from for document types, in the order shown. */
export const GUEST_DOCUMENT_TYPE_OPTIONS: readonly DocumentType[] = [
  'passport',
  'id_card',
  'residence_permit',
  'driving_licence',
  'other',
];

export interface GuestPreferencesRequest {
  language: LanguageCode;
}
