/** English strings: help. Keys are shared with every other language. */
export const help = {
  title: 'Help',
  host: {
    heading: 'Your host',
    call: 'Call',
    whatsapp: 'WhatsApp',
    email: 'Email',
    availability: 'Usually available: {hours}',
    none: 'Your host has not shared contact details here. Use the details in your booking confirmation.',
  },
  emergency: {
    heading: 'Emergency',
    text: 'In an emergency, call this number first.',
    call: 'Call {number}',
  },
  property: {
    heading: 'Address',
  },
  reference: {
    label: 'Booking reference',
    text: 'Quote it when you contact your host.',
  },
  door: {
    heading: 'Door didn’t open?',
    text: 'Try once more and follow the instructions on the Access page. If you are still locked out, contact your host.',
    action: 'Go to Access',
  },
  privacy: {
    heading: 'Your data',
    notice: 'Read your host’s privacy notice',
    device:
      'On this phone, Hapu keeps only your language choice. Your details go to your host and are not saved in this browser.',
    loadError: 'We could not load the privacy information',
  },
  signOut: {
    heading: 'This device',
    text: 'Signing out removes your stay from this browser. Your check-in stays with your host, and the link from your host lets you back in.',
    action: 'Sign out on this device',
    confirm: {
      title: 'Sign out on this device?',
      text: 'You will need the link from your host to come back.',
      action: 'Sign out',
    },
  },
} as const;
