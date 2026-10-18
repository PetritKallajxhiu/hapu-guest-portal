import { provideHttpClient, withXsrfConfiguration } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { XSRF_COOKIE, XSRF_HEADER } from '@hapu/guest-contracts';
import { routes } from './app.routes';
import { provideAppIcons } from './ui/icons';
import { provideToaster } from './ui/toaster';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    // The API issues the XSRF cookie; Angular echoes it on mutating same-origin requests.
    provideHttpClient(withXsrfConfiguration({ cookieName: XSRF_COOKIE, headerName: XSRF_HEADER })),
    provideAppIcons(),
    provideToaster(),
  ],
};
