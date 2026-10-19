/** English strings: home. Keys are shared with every other language. */
export const home = {
  title: 'Your stay',
  greeting: 'Welcome, {name}',
  loadError: 'We could not load your stay',
  stayCard: {
    heading: 'Your booking',
    dates: 'Dates',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    from: 'from {time}',
    until: 'by {time}',
    guests: 'Guests',
    reference: 'Booking reference',
    address: 'Address',
    map: 'Open in maps',
  },
  next: {
    heading: 'Next step',
    check_in: {
      title: 'Complete check-in',
      text: 'Your host needs a few details about everyone staying before you arrive. It takes a few minutes.',
      action: 'Complete check-in',
      progress_one: '{done} of {count} guest ready',
      progress_other: '{done} of {count} guests ready',
    },
    changes_requested: {
      title: 'Update your details',
      text: 'Your host asked you to change something before they can approve your check-in.',
      action: 'Update details',
    },
    rejected: {
      title: 'Your host could not accept your check-in',
      text: 'Contact your host to sort this out.',
      action: 'Contact your host',
    },
    reviewing: {
      title: 'Your host is reviewing your details',
      text: 'You do not need to do anything now. Door access appears here once your host approves.',
      accessFrom: 'Access opens {date} at {time}.',
    },
    open: {
      title: 'You can get in now',
      text: 'Your doors are ready to open from this phone.',
      action: 'Open doors',
    },
    not_yet: {
      title: 'Access opens {date} at {time}',
      text: 'Until then, the arrival guide explains how to find the property.',
      action: 'Arrival guide',
    },
    provisioning: {
      title: 'Your door code is being prepared',
      text: 'It will be ready before you arrive.',
      action: 'Arrival guide',
    },
    unavailable: {
      title: 'Doors cannot be opened from your phone right now',
      text: 'Your host’s instructions explain how to get in.',
      action: 'See instructions',
    },
    ended: {
      title: 'Your access has ended',
      text: 'Thank you for staying with us.',
    },
    revoked: {
      title: 'Your door access was stopped',
      text: 'Contact your host if you still need to get in.',
      action: 'Contact your host',
    },
    no_doors: {
      title: 'Your host will let you in',
      text: 'The arrival guide explains how to get in.',
      action: 'Arrival guide',
    },
    cancelled: {
      title: 'This booking was cancelled',
      text: 'If this is unexpected, contact your host.',
      action: 'Contact your host',
    },
    departed: {
      title: 'Thank you for staying',
      text: 'We hope you had a great time.',
    },
  },
  steps: {
    heading: 'Your progress',
    keys: {
      check_in: 'Online check-in',
      approval: 'Host review',
      access: 'Door access',
      stay: 'Your stay',
      check_out: 'Check-out',
    },
    states: {
      done: 'Done',
      current: 'Now',
      upcoming: 'Coming up',
      blocked: 'Needs attention',
      skipped: 'Not needed',
    },
  },
  checkOut: {
    title: 'Check-out today',
    text: 'Please leave by {time}. Door access ends at check-out.',
    action: 'Check-out instructions',
  },
  extras: {
    title: 'Extras from your host',
    text: 'Late check-out, transfers and more.',
    action: 'See extras',
  },
} as const;
