/** English strings: access. Keys are shared with every other language. */
export const access = {
  title: 'Access',
  loadError: 'We could not load your doors',
  intro: 'Doors are listed in the order you reach them.',
  window: 'Access from {from} until {until}.',
  empty: {
    title: 'No doors to open from your phone',
    text: 'Your host will explain how to get in. See the arrival guide.',
    action: 'Arrival guide',
  },
  kinds: {
    building_entrance: 'Building entrance',
    unit_door: 'Apartment door',
    gate: 'Gate',
    garage: 'Garage',
    common_area: 'Shared area',
    other: 'Door',
  },
  states: {
    available: {
      label: 'Ready',
    },
    not_yet_available: {
      label: 'Not open yet',
      text: 'Opens {date} at {time} ({relative}).',
      textNoTime: 'Opens at check-in time.',
    },
    awaiting_check_in: {
      label: 'Check-in needed',
      text: 'Complete online check-in to unlock this door.',
      action: 'Complete check-in',
    },
    awaiting_approval: {
      label: 'Waiting for your host',
      text: 'Your host is reviewing your check-in. This door unlocks once it is approved.',
    },
    provisioning: {
      label: 'Being prepared',
      text: 'Your code is being prepared. It will be ready before you arrive.',
    },
    expired: {
      label: 'Access ended',
      text: 'Access to this door has ended.',
    },
    revoked: {
      label: 'Access ended',
      text: 'Access to this door was stopped. Contact your host if you still need to get in.',
    },
    device_offline: {
      label: 'Not available',
      text: 'This door cannot be opened from your phone right now. Follow your host’s instructions or contact your host.',
    },
    unavailable: {
      label: 'Not available',
      text: 'Opening this door from your phone is not available right now. Follow your host’s instructions or contact your host.',
    },
  },
  open: {
    action: 'Open',
    sending: 'Sending the command to the door…',
    succeeded: 'Door unlocked. Push the door now.',
    unknown:
      'We sent the command but could not confirm it. Try the door. If it is still locked, wait a few seconds and try again.',
    failed: 'The door did not open.',
    failedAdvice: 'Wait a moment and try again. If it still does not open, contact your host.',
    notSent: 'The door was not opened.',
    retryIn: 'You can try again in {time}.',
    simulated: 'Demonstration: no real door was opened.',
    verifyFirst: 'Confirm the code from your email above, then you can open this door.',
  },
  pin: {
    show: 'Show code',
    hide: 'Hide code',
    label: 'Door code',
    validUntil: 'Valid until {until}.',
    notReady: 'Your code is being prepared. It will be ready before you arrive.',
  },
  manual: 'Follow your host’s instructions for this door.',
  manualVerifyFirst:
    'Confirm the code from your email above to see how to get in through this door.',
  instructions: 'How to get in',
  verification: {
    title: 'Confirm it is you',
    text: 'To keep your doors safe, we send a 6-digit code to the email address on the booking.',
    textGuide:
      'To keep your arrival details safe, we send a 6-digit code to the email address on the booking.',
    willSend: 'We will send it to {destination}.',
    sentTo: 'We sent a code to {destination}. It can take a minute to arrive.',
    send: 'Email me a code',
    resend: 'Send a new code',
    resendIn: 'You can ask for a new code in {time}.',
    resendReady: 'You can ask for a new code now.',
    code: 'Code from the email',
    codeHint: '6 digits',
    confirm: 'Confirm',
    format: 'Enter the 6 digits from the email.',
    invalid: 'That code is not right or has expired. Check the latest email or ask for a new code.',
    done: 'Thank you. You can now open your doors.',
    doneGuide: 'Thank you. The guide now shows everything your host shared.',
    noDestination:
      'We have no email address for this booking. Contact your host to open the doors.',
  },
  help: {
    summary: 'Door didn’t open?',
    general:
      'Check that you are at the right door, then try once more. After unlocking, push or pull the door firmly: some locks need a moment.',
  },
} as const;
