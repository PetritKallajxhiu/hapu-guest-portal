/** English strings: guide. Keys are shared with every other language. */
export const guide = {
  title: 'Guide',
  loadError: 'We could not load the guide',
  welcome: 'Welcome',
  wifi: {
    heading: 'Wi-Fi',
    network: 'Network',
    password: 'Password',
    noPassword: 'No password needed.',
  },
  sections: {
    arrival: 'Arrival',
    wifi: 'Wi-Fi',
    house_rules: 'House rules',
    checkout: 'Check-out',
    recommendations: 'Recommendations',
    transport: 'Getting around',
    emergency: 'Emergency',
    appliances: 'Appliances',
    parking: 'Parking',
    waste: 'Rubbish and recycling',
  },
  hidden: 'More appears here once your host approves your check-in: {sections}.',
  hiddenVerification:
    'More appears here once you confirm the code from your email on the Access page: {sections}.',
  hiddenEnded: 'Your access to the doors has ended, so these are no longer shown: {sections}.',
  hiddenUnavailable: 'These could not be loaded just now: {sections}. Try again in a moment.',
  verifyAction: 'Confirm the code',
  recommendations: {
    heading: 'Recommendations',
    categories: {
      food: 'Food',
      drinks: 'Drinks',
      sight: 'Sights',
      beach: 'Beaches',
      shopping: 'Shopping',
      health: 'Health',
      transport: 'Transport',
      other: 'Other',
    },
    website: 'Website',
    map: 'Open in maps',
  },
  empty: {
    title: 'No guide yet',
    text: 'Your host has not added a guide for this property yet. Contact your host with any questions.',
  },
} as const;
