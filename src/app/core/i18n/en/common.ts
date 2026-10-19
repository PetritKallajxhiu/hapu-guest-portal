import type { LanguageCode } from '@hapu/guest-contracts';

/** English strings: common. Keys are shared with every other language. */
export const common = {
  skipToContent: 'Skip to content',
  loading: 'Loading…',
  nav: {
    label: 'Main',
    home: 'Home',
    checkIn: 'Check-in',
    access: 'Access',
    guide: 'Guide',
    help: 'Help',
    actionNeeded: 'action needed',
  },
  language: {
    label: 'Language',
  },
  /** Languages hosts write in (the API's LANGUAGES), as in "Your host wrote this in English." */
  languages: {
    en: 'English',
    sq: 'Albanian',
  } satisfies Record<LanguageCode, string>,
  actions: {
    retry: 'Try again',
    cancel: 'Cancel',
    closeDialog: 'Close dialog',
  },
  copy: {
    copy: 'Copy',
    copied: 'Copied',
    copiedMessage: 'Copied to the clipboard.',
    failed: 'Could not copy. Press and hold the text to copy it yourself.',
  },
  validation: {
    prefix: 'Error:',
    required: 'This field is required.',
    requiredMarker: '(required)',
    email: 'Enter an email address like name@example.com.',
    minLength_one: 'Use at least {count} character.',
    minLength_other: 'Use at least {count} characters.',
    maxLength_one: 'Use {count} character or fewer.',
    maxLength_other: 'Use {count} characters or fewer.',
    min: 'Enter {min} or more.',
    max: 'Enter {max} or less.',
    pattern: 'Check the format of this value.',
    server: 'This was not accepted. Check it and try again.',
    invalid: 'Check this value.',
    futureDate: 'This date cannot be in the future.',
  },
  counts: {
    nights_one: '{count} night',
    nights_other: '{count} nights',
    adults_one: '{count} adult',
    adults_other: '{count} adults',
    children_one: '{count} child',
    children_other: '{count} children',
  },
  offline: 'You are offline. What you see may be out of date.',
  stale: 'We could not refresh this page. You are seeing the last information we loaded.',
  timeZone: 'Times are local time at the property ({zone}).',
  simulated: {
    title: 'Demonstration',
    text: 'These doors are simulated and no real lock is controlled.',
    badge: 'Demonstration',
  },
  newTab: '(opens in a new tab)',
  hostLanguage: 'Your host wrote this in {language}.',
} as const;
