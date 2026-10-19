import type { Routes } from '@angular/router';
import { CheckInStore } from './check-in-store';

/** `/stay/check-in`: guests → one form per guest → review and send. */
export const CHECK_IN_ROUTES: Routes = [
  {
    path: '',
    providers: [CheckInStore],
    children: [
      {
        path: '',
        title: 'checkIn.title',
        loadComponent: () => import('./check-in-overview').then((m) => m.CheckInOverview),
      },
      {
        path: 'guests/:guestId',
        title: 'checkIn.title',
        loadComponent: () => import('./guest-form-page').then((m) => m.GuestFormPage),
      },
      {
        path: 'review',
        title: 'checkIn.review.title',
        loadComponent: () => import('./check-in-review').then((m) => m.CheckInReview),
      },
    ],
  },
];
