import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n/i18n';
import { PlainLayout } from '../../shell/plain-layout';
import { StatusView } from '../../shell/status-view';
import { Button } from '../../ui/button';

/** Any unknown address: says so and leads back to the stay. */
@Component({
  selector: 'app-not-found',
  imports: [Button, PlainLayout, RouterLink, StatusView, TranslatePipe],
  template: `
    <app-plain-layout>
      <app-status-view
        icon="lucideCompass"
        [heading]="'session.notFound.title' | t"
        [text]="'session.notFound.text' | t"
      >
        <a appButton variant="primary" routerLink="/stay">{{ 'session.notFound.action' | t }}</a>
      </app-status-view>
    </app-plain-layout>
  `,
})
export class NotFound {}
