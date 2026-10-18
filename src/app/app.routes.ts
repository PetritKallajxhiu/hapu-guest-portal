import type { Routes } from '@angular/router';
import { PlaceholderPage } from './pages/placeholder/placeholder-page';

/**
 * Guest portal routes. `/g/:token` exchanges a guest link for a session and
 * immediately replaces the URL, so the secret does not stay in the address
 * bar or history. Everything under `/stay` needs a guest session.
 */
export const routes: Routes = [
  { path: '', component: PlaceholderPage },
  { path: 'g/:token', component: PlaceholderPage },
  { path: 'stay', component: PlaceholderPage },
  { path: '**', component: PlaceholderPage },
];
