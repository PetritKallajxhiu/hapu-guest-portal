import { Component } from '@angular/core';
import { TranslatePipe } from '../core/i18n/i18n';
import { Callout } from '../ui/callout';

/**
 * Shown on every screen of a stay whose doors include a development
 * simulator, so nobody mistakes a demonstration for a real door.
 */
@Component({
  selector: 'app-simulated-banner',
  imports: [Callout, TranslatePipe],
  host: { class: 'block' },
  template: `
    <app-callout tone="warning" [heading]="'common.simulated.title' | t">
      {{ 'common.simulated.text' | t }}
    </app-callout>
  `,
})
export class SimulatedBanner {}
