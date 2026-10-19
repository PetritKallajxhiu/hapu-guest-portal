import { inject } from '@angular/core';
import { type CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { LinkExchange } from '../../core/session/link-exchange';
import { OPEN_PATH } from '../../core/session/link-token';

/**
 * `/g/:token` reached through the router rather than a page load (main.ts
 * handles page loads before Angular starts): starts the exchange and replaces
 * the history entry with `/open`, so the secret is never rendered or kept in
 * the history.
 */
export const guestLinkGuard: CanActivateFn = (route) => {
  void inject(LinkExchange).start(route.paramMap.get('token') ?? '');
  return new RedirectCommand(inject(Router).parseUrl(OPEN_PATH), { replaceUrl: true });
};
