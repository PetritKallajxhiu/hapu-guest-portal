/** English strings: opening a guest link and the full-page session messages. */
export const session = {
  opening: {
    title: 'Opening your stay',
    text: 'One moment while we check your link…',
  },
  retry: {
    title: 'We could not open your stay',
    network: 'Your phone seems to be offline or the connection is weak. Check it, then try again.',
    rate_limited:
      'There were too many attempts from this connection. Wait a minute, then try again.',
    server: 'Something went wrong on our side. Try again in a moment.',
    cookies:
      'Your browser did not accept cookies from this site, and Hapu needs one to keep your stay open. Allow cookies for this site, then try again.',
  },
  problems: {
    link_invalid: {
      title: 'This link is not valid',
      text: 'Check that you opened the complete link from your host. If it still does not work, ask your host to send it again.',
    },
    link_expired: {
      title: 'This stay has ended',
      text: 'The link from your host works until the end of the stay. For another booking, use the link sent for it.',
    },
    link_revoked: {
      title: 'This link is no longer active',
      text: 'Your host may have sent you a new one. Check your email and messages for the latest link.',
    },
    session_ended: {
      title: 'Your session has ended',
      text: 'Open the link from your host again to continue.',
    },
    no_session: {
      title: 'Open the link from your host',
      text: 'To see your stay, open the link your host sent you by email or message.',
    },
    signed_out: {
      title: 'You have signed out on this device',
      text: 'Open the link from your host whenever you want to come back.',
    },
    cookies_blocked: {
      title: 'Your browser blocked cookies',
      text: 'Hapu needs a cookie to keep your stay open on this phone. Allow cookies for this site, or leave private browsing, then open the link from your host again.',
    },
  },
  contactHint: 'Need help? Contact your host with the details in your booking confirmation.',
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist.',
    action: 'Go to your stay',
  },
} as const;
