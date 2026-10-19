/** English strings: errors. Keys are shared with every other language. */
export const errors = {
  network: 'We could not connect. Check your internet connection and try again.',
  server: 'Something went wrong on our side. Try again in a moment.',
  generic: 'That did not work. Try again.',
  rateLimited: 'There were too many attempts. Wait a minute, then try again.',
  notFound: 'This is no longer available. Reload the page to see the latest information.',
  conflict: 'Something changed in the meantime. Reload the page and try again.',
  forbidden: 'This is not available for your booking.',
  reload: 'This page needs a refresh. Reload it and try again.',
  validation: 'Some details need attention.',
  payloadTooLarge: 'This file is too large.',
  unsupportedMediaType: 'This type of file is not accepted.',
  checkInClosed: 'Check-in can no longer be changed online. Contact your host.',
  checkInIncomplete: 'Some guests still have missing details.',
  consentRequired: 'Please tick the required confirmations.',
  documentRejected:
    'This photo could not be used. Take a sharper photo without glare and try again.',
  verificationInvalid:
    'That code is not right or has expired. Check the latest email or ask for a new code.',
  verificationRequired: 'Confirm the code from your email first.',
  verificationLocked:
    'Too many wrong codes were entered with this link. Ask your host to send you a new link.',
  accessNotAvailable:
    'This door cannot be opened from your phone. Follow your host’s instructions.',
  accessNotYetActive: 'This door does not open yet. Check the time it opens.',
  accessEnded: 'Access to this door has ended.',
  checkInRequired: 'Complete online check-in first.',
  approvalRequired: 'Your host has not approved your check-in yet.',
  deviceOffline:
    'The lock is not connected right now, so it cannot be opened from your phone. Follow your host’s instructions or contact your host.',
  deviceBusy: 'The lock is busy. Wait a few seconds and try again.',
  unlockRateLimited:
    'You have tried many times. Wait a few minutes before trying again, or contact your host.',
} as const;
