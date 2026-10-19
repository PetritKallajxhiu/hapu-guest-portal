import { booleanAttribute, Component, computed, input } from '@angular/core';
import type { GuestStay } from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { TranslatePipe } from '../../core/i18n/i18n';
import { mailtoHref, telHref, whatsappHref } from '../../core/links';
import { Button } from '../../ui/button';

/**
 * How to reach the host (call, WhatsApp, email, with their hours) and the
 * emergency number. Used on Help and under every door's "Door didn't open?".
 */
@Component({
  selector: 'app-host-contact',
  imports: [Button, NgIcon, TranslatePipe],
  host: { class: 'block' },
  template: `
    @let contact = stay().hostContact;
    <p class="font-medium text-ink">{{ contact.name }}</p>
    @if (contact.availability; as hours) {
      <p class="text-sm text-ink-muted" [attr.lang]="contentLang()">
        {{ 'help.host.availability' | t: { hours } }}
      </p>
    }
    @if (phone() || whatsapp() || email()) {
      <div class="mt-3 grid gap-2 sm:grid-cols-3">
        @if (phone(); as href) {
          <a appButton [href]="href">
            <ng-icon name="lucidePhone" aria-hidden="true" />
            {{ 'help.host.call' | t }}
            <span class="sr-only">{{ contact.name }}</span>
          </a>
        }
        @if (whatsapp(); as href) {
          <a appButton [href]="href" target="_blank" rel="noopener noreferrer">
            <ng-icon name="lucideMessageCircle" aria-hidden="true" />
            {{ 'help.host.whatsapp' | t }}
            <span class="sr-only">{{ 'common.newTab' | t }}</span>
          </a>
        }
        @if (email(); as href) {
          <a appButton [href]="href">
            <ng-icon name="lucideMail" aria-hidden="true" />
            {{ 'help.host.email' | t }}
          </a>
        }
      </div>
    } @else {
      <p class="mt-1 text-sm text-ink-muted">{{ 'help.host.none' | t }}</p>
    }

    @if (showEmergency() && emergency(); as href) {
      <div class="mt-4 rounded-control bg-danger-50 p-3">
        <p class="text-sm font-medium text-danger-800">{{ 'help.emergency.heading' | t }}</p>
        <a appButton variant="danger" class="mt-2 w-full" [href]="href">
          <ng-icon name="lucideSiren" aria-hidden="true" />
          {{ 'help.emergency.call' | t: { number: stay().emergency.number } }}
        </a>
      </div>
    }
  `,
})
export class HostContact {
  readonly stay = input.required<GuestStay>();
  readonly showEmergency = input(false, { transform: booleanAttribute });
  readonly contentLang = input<string | null>(null);

  protected readonly phone = computed(() => telHref(this.stay().hostContact.phone));
  protected readonly whatsapp = computed(() => whatsappHref(this.stay().hostContact.whatsapp));
  protected readonly email = computed(() => mailtoHref(this.stay().hostContact.email));
  protected readonly emergency = computed(() => telHref(this.stay().emergency.number));
}
