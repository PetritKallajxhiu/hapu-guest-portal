import type { AccessPointKind, GuestAccessState } from '@hapu/guest-contracts';
import type { TranslationKey } from '../../core/i18n/i18n';
import type { Tone } from '../../ui/badge';

/** Badge tone per door state; the badge text always says the state too. */
export const STATE_TONES: Readonly<Record<GuestAccessState, Tone>> = {
  available: 'success',
  not_yet_available: 'info',
  awaiting_check_in: 'warning',
  awaiting_approval: 'info',
  provisioning: 'info',
  expired: 'neutral',
  revoked: 'danger',
  device_offline: 'warning',
  unavailable: 'warning',
};

export function stateLabelKey(state: GuestAccessState): TranslationKey {
  return `access.states.${state}.label`;
}

export function kindKey(kind: AccessPointKind): TranslationKey {
  return `access.kinds.${kind}`;
}
