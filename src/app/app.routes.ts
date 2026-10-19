import type { Routes } from '@angular/router';
import { guestLinkGuard } from './pages/open/guest-link-guard';
import { StayShell } from './shell/stay-shell';

/**
 * Guest portal routes. A guest link `/g/<token>` never reaches the router on
 * a page load: main.ts takes the secret out of the URL first and the page
 * starts at `/open`. Everything under `/stay` needs a guest session; the API
 * decides, and StayShell shows why when there is none.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'stay' },
  {
    path: 'open',
    title: 'session.opening.title',
    loadComponent: () => import('./pages/open/open-link').then((m) => m.OpenLink),
  },
  { path: 'g/:token', canActivate: [guestLinkGuard], children: [] },
  {
    path: 'stay',
    component: StayShell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'home.title',
        loadComponent: () => import('./pages/home/home-page').then((m) => m.HomePage),
      },
      {
        path: 'check-in',
        loadChildren: () =>
          import('./pages/check-in/check-in.routes').then((m) => m.CHECK_IN_ROUTES),
      },
      {
        path: 'access',
        title: 'access.title',
        loadComponent: () => import('./pages/access/access-page').then((m) => m.AccessPage),
      },
      {
        path: 'guide',
        title: 'guide.title',
        loadComponent: () => import('./pages/guide/guide-page').then((m) => m.GuidePage),
      },
      {
        path: 'services',
        title: 'services.title',
        loadComponent: () => import('./pages/services/services-page').then((m) => m.ServicesPage),
      },
      {
        path: 'help',
        title: 'help.title',
        loadComponent: () => import('./pages/help/help-page').then((m) => m.HelpPage),
      },
    ],
  },
  {
    path: '**',
    title: 'session.notFound.title',
    loadComponent: () => import('./pages/status/not-found').then((m) => m.NotFound),
  },
];
