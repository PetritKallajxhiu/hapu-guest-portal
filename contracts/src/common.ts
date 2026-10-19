/**
 * Primitives shared by every Hapu API surface. This package is mirrored into
 * hapu-guest-portal, so it must stay framework-free and self-contained.
 */

/** MongoDB ObjectId serialised as a 24-character hex string. */
export type Id = string;

/** ISO-8601 instant in UTC, e.g. `2026-10-18T09:30:00.000Z`. */
export type IsoDateTime = string;

/**
 * Calendar date without time zone, `YYYY-MM-DD`.
 *
 * Stay dates are property-local: `arrival` is the first night, `departure`
 * is the day the guest leaves (exclusive, like an iCal DTEND).
 */
export type IsoDate = string;

/** Local wall-clock time `HH:mm` (24 h), interpreted in the property's time zone. */
export type LocalTime = string;

export const ISO_DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const LOCAL_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** ISO 3166-1 alpha-2 country code in upper case, e.g. `AL`. */
export type CountryCode = string;
export const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

/**
 * Interface languages. Adding a language: add its code here, add a dictionary
 * in each app (see the translation guide), and hosts can then fill content in it.
 */
export const LANGUAGES = ['en', 'sq'] as const;
export type LanguageCode = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const LANGUAGE_NAMES: Readonly<Record<LanguageCode, string>> = {
  en: 'English',
  sq: 'Shqip',
};

export function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

/**
 * Host-authored text in several languages. Guests receive one resolved string:
 * their language, else the property's default language, else any filled one.
 */
export type LocalizedText = Partial<Record<LanguageCode, string>>;

export function resolveText(
  text: LocalizedText | null | undefined,
  language: LanguageCode,
  fallback: LanguageCode = DEFAULT_LANGUAGE,
): string {
  if (!text) return '';
  return (
    text[language]?.trim() ||
    text[fallback]?.trim() ||
    Object.values(text)
      .find((value) => value?.trim())
      ?.trim() ||
    ''
  );
}

export interface PageQuery {
  /** 1-based page number. */
  page?: number;
  pageSize?: number;
}

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface FieldError {
  /** Dot-separated path of the offending field, e.g. `address.city`. */
  field: string;
  message: string;
}

/**
 * Error body returned by every failing API call (RFC 9457 problem details,
 * served as `application/problem+json`). Clients localise by `code`; `detail`
 * is English and meant for logs and developers.
 */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  /** Stable machine-readable code, see {@link ERROR_CODES}. */
  code: ErrorCode;
  errors?: FieldError[];
  instance?: string;
  requestId?: string;
}

export const ERROR_CODES = [
  // Generic
  'validation_failed',
  'unauthenticated',
  'forbidden',
  'not_found',
  'conflict',
  'rate_limited',
  'csrf_invalid',
  'payload_too_large',
  'unsupported_media_type',
  'internal_error',
  // Host accounts and workspaces
  'invalid_credentials',
  'email_not_verified',
  'account_locked',
  'token_invalid',
  'email_taken',
  'plan_limit_reached',
  'invitation_email_mismatch',
  'last_owner',
  // Guest links and sessions
  'guest_link_invalid',
  'guest_link_expired',
  'guest_link_revoked',
  'guest_session_expired',
  'verification_required',
  'verification_invalid',
  /** The link used up its wrong step-up codes: only a new link from the host passes step-up. */
  'verification_locked',
  // Check-in
  'check_in_closed',
  'check_in_incomplete',
  'consent_required',
  'document_rejected',
  // Access
  'access_not_available',
  'access_not_yet_active',
  'access_expired',
  'access_revoked',
  'check_in_required',
  'approval_required',
  'capability_not_supported',
  'device_offline',
  'device_busy',
  'unlock_rate_limited',
  'provider_error',
  'provider_auth_failed',
  'integration_disabled',
  'simulator_only',
  /** A provider account cannot be disconnected while a keypad code on its devices may still work. */
  'integration_codes_pending',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

/** Who did something. Guests act through their reservation, never as users. */
export interface ActorRef {
  type: 'user' | 'guest' | 'system' | 'provider';
  id?: Id;
  name?: string;
}
