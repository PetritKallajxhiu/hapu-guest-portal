import {
  provideHttpClient,
  withInterceptors,
  withXhr,
  withXsrfConfiguration,
} from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { XSRF_COOKIE, XSRF_HEADER } from '@hapu/guest-contracts';
import { routes } from './app.routes';
import { csrfRetryInterceptor } from './core/api/csrf-retry';
import { TranslatedTitleStrategy } from './core/i18n/title-strategy';
import { sessionInterceptor } from './core/session/session-interceptor';
import { provideAppIcons } from './ui/icons';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),
    { provide: TitleStrategy, useExisting: TranslatedTitleStrategy },
    // The API issues the XSRF cookie; Angular echoes it on mutating same-origin requests
    // (csrfRetryInterceptor covers the first request, made before the cookie exists).
    // XHR rather than the default fetch backend: only XHR reports upload progress,
    // which document photos show on slow connections.
    provideHttpClient(
      withXhr(),
      withXsrfConfiguration({ cookieName: XSRF_COOKIE, headerName: XSRF_HEADER }),
      withInterceptors([csrfRetryInterceptor, sessionInterceptor]),
    ),
    provideAppIcons(),
  ],
};
