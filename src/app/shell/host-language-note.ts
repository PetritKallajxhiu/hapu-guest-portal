import { Component, computed, inject, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { I18n } from '../core/i18n/i18n';
import { GuestSessionState } from '../core/session/session-state';

/**
 * "Your host wrote this in English." above texts that are not in the
 * interface language. The interface offers more languages than hosts can
 * write content in (the API's `LANGUAGES`), and a host may have filled only
 * one of those: a guest reading German should know why the door
 * instructions are in English, rather than think the switcher is broken.
 * Renders nothing when the languages match.
 */
@Component({
  selector: 'app-host-language-note',
  imports: [NgIcon],
  host: { class: 'block empty:hidden' },
  template: `
    @if (note(); as text) {
      <p class="flex items-center gap-2 text-sm text-ink-subtle">
        <ng-icon name="lucideLanguages" class="shrink-0" aria-hidden="true" />
        {{ text }}
      </p>
    }
  `,
})
export class HostLanguageNote {
  private readonly i18n = inject(I18n);
  private readonly session = inject(GuestSessionState);

  /** Language of the texts; by default the language of the host's content. */
  readonly language = input<string | null | undefined>(undefined);

  protected readonly note = computed(() => {
    const given = this.language();
    const language = given === undefined ? this.session.contentLanguage() : given;
    return language && language !== this.i18n.language
      ? this.i18n.t('common.hostLanguage', { language: this.i18n.languageName(language) })
      : null;
  });
}
