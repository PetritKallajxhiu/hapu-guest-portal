import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { XSRF_COOKIE, XSRF_HEADER } from '@hapu/guest-contracts';
import { routes } from './app.routes';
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
    // The API issues the XSRF cookie; Angular echoes it on mutating same-origin requests.
    // The XHR backend is kept on purpose: it reports upload progress for document photos.
    provideHttpClient(
      withXsrfConfiguration({ cookieName: XSRF_COOKIE, headerName: XSRF_HEADER }),
      withInterceptors([sessionInterceptor]),
    ),
    provideAppIcons(),
  ],
};
