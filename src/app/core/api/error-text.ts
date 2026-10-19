import type { ErrorCode } from '@hapu/guest-contracts';
import type { TranslationKey } from '../i18n/i18n';
import type { ApiError } from './api';

const BY_CODE: Partial<Record<ErrorCode, TranslationKey>> = {
  rate_limited: 'errors.rateLimited',
  not_found: 'errors.notFound',
  conflict: 'errors.conflict',
  forbidden: 'errors.forbidden',
  csrf_invalid: 'errors.reload',
  validation_failed: 'errors.validation',
  payload_too_large: 'errors.payloadTooLarge',
  unsupported_media_type: 'errors.unsupportedMediaType',
  check_in_closed: 'errors.checkInClosed',
  check_in_incomplete: 'errors.checkInIncomplete',
  consent_required: 'errors.consentRequired',
  document_rejected: 'errors.documentRejected',
  verification_invalid: 'errors.verificationInvalid',
  verification_required: 'errors.verificationRequired',
  verification_locked: 'errors.verificationLocked',
  access_not_available: 'errors.accessNotAvailable',
  access_not_yet_active: 'errors.accessNotYetActive',
  access_expired: 'errors.accessEnded',
  access_revoked: 'errors.accessEnded',
  check_in_required: 'errors.checkInRequired',
  approval_required: 'errors.approvalRequired',
  capability_not_supported: 'errors.accessNotAvailable',
  integration_disabled: 'errors.accessNotAvailable',
  simulator_only: 'errors.accessNotAvailable',
  device_offline: 'errors.deviceOffline',
  device_busy: 'errors.deviceBusy',
  unlock_rate_limited: 'errors.unlockRateLimited',
};

/**
 * The translated message for a failed request. The API's own `detail` is
 * English developer text and may name internals, so guests only ever see
 * one of these messages.
 */
export function errorTextKey(error: ApiError): TranslationKey {
  if (error.network) return 'errors.network';
  return BY_CODE[error.code] ?? (error.status >= 500 ? 'errors.server' : 'errors.generic');
}
