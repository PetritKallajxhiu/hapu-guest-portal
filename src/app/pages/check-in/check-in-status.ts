import { Component, computed, inject, input } from '@angular/core';
import type { GuestCheckIn } from '@hapu/guest-contracts';
import { TranslatePipe } from '../../core/i18n/i18n';
import { GuestSessionState } from '../../core/session/session-state';
import { Callout, type CalloutTone } from '../../ui/callout';

type Notice = 'submitted' | 'approved' | 'rejected' | 'changes_requested' | 'locked';

const TONES: Readonly<Record<Notice, CalloutTone>> = {
  submitted: 'info',
  approved: 'success',
  rejected: 'danger',
  changes_requested: 'warning',
  locked: 'info',
};

/** Where the check-in stands when it is not simply being filled in, with the host's message. */
@Component({
  selector: 'app-check-in-status',
  imports: [Callout, TranslatePipe],
  host: { class: 'block empty:hidden' },
  template: `
    @if (notice(); as kind) {
      <app-callout [tone]="tones[kind]" [heading]="titleKey() | t">
        {{ textKey() | t }}
      </app-callout>
    }
    @if (hostMessage(); as message) {
      <figure class="mt-3 rounded-control border-s-4 border-warning-500 bg-warning-50 px-4 py-3">
        <figcaption class="text-sm font-medium text-ink">
          {{ 'checkIn.hostMessage' | t }}
        </figcaption>
        <blockquote class="mt-1 whitespace-pre-line text-ink" [attr.lang]="contentLanguage()">
          {{ message }}
        </blockquote>
      </figure>
    }
  `,
})
export class CheckInStatusNotice {
  readonly checkIn = input.required<GuestCheckIn>();

  protected readonly tones = TONES;
  protected readonly contentLanguage = inject(GuestSessionState).contentLanguage;

  protected readonly notice = computed<Notice | null>(() => {
    const { status, editable } = this.checkIn();
    if (status === 'changes_requested') return 'changes_requested';
    if (editable) return null;
    if (status === 'submitted' || status === 'approved' || status === 'rejected') return status;
    return 'locked';
  });

  protected readonly titleKey = computed(
    () => `checkIn.status.${this.notice() ?? 'locked'}.title` as const,
  );
  protected readonly textKey = computed(
    () => `checkIn.status.${this.notice() ?? 'locked'}.text` as const,
  );

  protected readonly hostMessage = computed(() => {
    const { status, hostMessage } = this.checkIn();
    return (status === 'changes_requested' || status === 'rejected') && hostMessage?.trim()
      ? hostMessage.trim()
      : null;
  });
}
