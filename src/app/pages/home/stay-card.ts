import { Component, computed, inject, input } from '@angular/core';
import type { GuestStay } from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { Formatter } from '../../core/format/formatter';
import { I18n, TranslatePipe } from '../../core/i18n/i18n';
import { mapsHref } from '../../core/links';
import { addressLines } from './address';

/**
 * Property, dates with nights, check-in and check-out times and the address.
 * Dates and times are the property's own (never converted to the phone's
 * zone); when the phone is in another zone, a note says so.
 */
@Component({
  selector: 'app-stay-card',
  imports: [NgIcon, TranslatePipe],
  host: { class: 'ui-card block overflow-hidden' },
  template: `
    @let s = stay();
    @if (coverImage(); as src) {
      <img [src]="src" alt="" class="h-36 w-full object-cover" loading="lazy" decoding="async" />
    }
    <section class="p-5" aria-labelledby="stay-card-heading">
      <h2 id="stay-card-heading" class="font-serif text-2xl leading-tight text-ink">
        <span class="sr-only">{{ 'home.stayCard.heading' | t }}: </span>{{ s.property.name }}
      </h2>
      @if (s.property.unitName; as unit) {
        <p class="mt-0.5 text-ink-muted">{{ unit }}</p>
      }

      <dl class="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
        <div>
          <dt class="text-caption text-ink-subtle">{{ 'home.stayCard.checkIn' | t }}</dt>
          <dd class="mt-0.5 font-medium text-ink">{{ arrival() }}</dd>
          <dd class="text-sm text-ink-muted">
            {{ 'home.stayCard.from' | t: { time: checkInTime() } }}
          </dd>
        </div>
        <div>
          <dt class="text-caption text-ink-subtle">{{ 'home.stayCard.checkOut' | t }}</dt>
          <dd class="mt-0.5 font-medium text-ink">{{ departure() }}</dd>
          <dd class="text-sm text-ink-muted">
            {{ 'home.stayCard.until' | t: { time: checkOutTime() } }}
          </dd>
        </div>
        <div>
          <dt class="text-caption text-ink-subtle">{{ 'home.stayCard.dates' | t }}</dt>
          <dd class="mt-0.5 text-ink">{{ nights() }}</dd>
        </div>
        <div>
          <dt class="text-caption text-ink-subtle">{{ 'home.stayCard.guests' | t }}</dt>
          <dd class="mt-0.5 text-ink">{{ guests() }}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-caption text-ink-subtle">{{ 'home.stayCard.reference' | t }}</dt>
          <dd class="ui-mono mt-0.5 text-ink" translate="no">{{ s.reference }}</dd>
        </div>
        <div class="col-span-2">
          <dt class="text-caption text-ink-subtle">{{ 'home.stayCard.address' | t }}</dt>
          <dd class="mt-0.5 text-ink">
            <address class="not-italic">
              @for (line of address(); track $index) {
                <span class="block">{{ line }}</span>
              }
            </address>
            @if (mapLink(); as href) {
              <a
                class="ui-link mt-2 inline-flex min-h-11 items-center gap-1.5"
                [href]="href"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ng-icon name="lucideMapPin" aria-hidden="true" />
                {{ 'home.stayCard.map' | t }}
                <span class="sr-only">{{ 'common.newTab' | t }}</span>
              </a>
            }
          </dd>
        </div>
      </dl>

      @if (zone(); as name) {
        <p class="mt-4 flex items-start gap-2 text-caption text-ink-subtle">
          <ng-icon name="lucideClock" class="mt-0.5 shrink-0" aria-hidden="true" />
          {{ 'common.timeZone' | t: { zone: name } }}
        </p>
      }
    </section>
  `,
})
export class StayCard {
  private readonly format = inject(Formatter);
  private readonly i18n = inject(I18n);

  readonly stay = input.required<GuestStay>();

  protected readonly arrival = computed(() => this.format.date(this.stay().arrival, 'long'));
  protected readonly departure = computed(() => this.format.date(this.stay().departure, 'long'));
  protected readonly checkInTime = computed(() => this.format.time(this.stay().checkInFrom));
  protected readonly checkOutTime = computed(() => this.format.time(this.stay().checkOutUntil));
  protected readonly nights = computed(() =>
    this.i18n.plural('common.counts.nights', this.stay().nights),
  );
  protected readonly guests = computed(() => {
    const { adults, children } = this.stay().guests;
    const parts = [this.i18n.plural('common.counts.adults', adults)];
    if (children > 0) parts.push(this.i18n.plural('common.counts.children', children));
    return new Intl.ListFormat(this.i18n.locale, { type: 'conjunction' }).format(parts);
  });
  protected readonly address = computed(() =>
    addressLines(this.stay().property.address, this.i18n.locale),
  );
  protected readonly mapLink = computed(() => mapsHref(this.stay().property.location));
  protected readonly zone = computed(() =>
    this.format.foreignTimeZone(this.stay().property.timezone, new Date(this.stay().checkInAt)),
  );
  /** Same-origin images only: the portal makes no third-party requests (and the CSP agrees). */
  protected readonly coverImage = computed(() => {
    const url = this.stay().property.coverImageUrl;
    return url && url.startsWith('/') && !url.startsWith('//') ? url : null;
  });
}
