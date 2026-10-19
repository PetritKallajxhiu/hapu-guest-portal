/** English strings: services. Keys are shared with every other language. */
export const services = {
  title: 'Extras',
  intro: 'Extras offered by your host. You pay your host directly: Hapu does not take payments.',
  loadError: 'We could not load the extras',
  empty: {
    title: 'No extras offered',
    text: 'Your host does not offer extras for this stay.',
  },
  pricing: {
    free: 'Free',
    fixed: '{price}',
    per_night: '{price} per night',
    per_person: '{price} per person',
    on_request: 'Price on request',
  },
  request: {
    open: 'Request',
    quantity: 'Quantity',
    date: 'Date',
    note: 'Note for your host (optional)',
    noteCount: '{count} of {max} characters',
    submit: 'Send request',
    sent: 'Request sent. Your host will confirm it.',
  },
  requests: {
    heading: 'Your requests',
    quantity: 'Quantity: {count}',
    date: 'Date: {date}',
    statuses: {
      requested: 'Waiting for your host',
      confirmed: 'Confirmed',
      declined: 'Declined',
      cancelled: 'Cancelled',
    },
  },
} as const;
