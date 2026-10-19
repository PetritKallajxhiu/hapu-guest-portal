import { DestroyRef, DOCUMENT, inject, Service, signal } from '@angular/core';

/**
 * Whether the phone believes it is online. Browsers can report "online" on a
 * captive portal or a dead roaming link, so pages still handle failed
 * requests; this only drives the offline notice and the automatic refresh
 * when the connection comes back.
 */
@Service()
export class Connectivity {
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly status = signal(this.window?.navigator.onLine ?? true);

  readonly online = this.status.asReadonly();

  constructor() {
    const win = this.window;
    if (!win) return;
    const update = () => this.status.set(win.navigator.onLine);
    win.addEventListener('online', update);
    win.addEventListener('offline', update);
    inject(DestroyRef).onDestroy(() => {
      win.removeEventListener('online', update);
      win.removeEventListener('offline', update);
    });
  }
}
