import { Component, inject, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { GuestApi } from '../core/api/guest-api';
import { I18n, TranslatePipe } from '../core/i18n/i18n';
import { isUiLanguage, LANGUAGE_INFO, toApiLanguage, UI_LANGUAGES } from '../core/i18n/languages';
import { LinkExchange } from '../core/session/link-exchange';
import { GuestSessionState } from '../core/session/session-state';
import { uniqueId } from '../ui/id';

/**
 * Language picker on every screen. Each language is listed in its own name
 * (and marked with its `lang`), so a guest finds theirs whatever the page is
 * in now. With a session, the API is told first so host texts and emails
 * follow (in the closest language hosts can write in, see `toApiLanguage`);
 * then the page reloads in the new language. While a guest link waits for a
 * retry the page is not reloaded (that would lose the link): the choice is
 * applied when the stay opens.
 */
@Component({
  selector: 'app-language-switcher',
  imports: [NgIcon, TranslatePipe],
  host: { class: 'relative flex items-center' },
  template: `
    <label [for]="id" class="sr-only">{{ 'common.language.label' | t }}</label>
    <ng-icon
      name="lucideLanguages"
      class="pointer-events-none absolute start-3 text-ink-muted"
      aria-hidden="true"
    />
    <select
      [id]="id"
      class="ui-select language-select"
      autocomplete="off"
      [attr.aria-busy]="busy() ? 'true' : null"
      (change)="change($event)"
    >
      @for (option of options; track option.code) {
        <option
          [value]="option.code"
          [attr.lang]="option.code"
          [selected]="option.code === current()"
        >
          {{ option.name }}
        </option>
      }
    </select>
  `,
  styles: `
    .language-select {
      padding-inline-start: 2.25rem;
      width: auto;
      max-width: 11rem;
    }
  `,
})
export class LanguageSwitcher {
  private readonly i18n = inject(I18n);
  private readonly api = inject(GuestApi);
  private readonly session = inject(GuestSessionState);
  private readonly exchange = inject(LinkExchange);

  protected readonly id = uniqueId('language');
  protected readonly current = this.i18n.selected;
  protected readonly options = UI_LANGUAGES.map((code) => ({
    code,
    name: LANGUAGE_INFO[code].name,
  }));
  protected readonly busy = signal(false);

  protected async change(event: Event): Promise<void> {
    const language = (event.target as HTMLSelectElement).value;
    if (!isUiLanguage(language) || language === this.current() || this.busy()) return;
    if (this.exchange.holdsLink()) {
      this.i18n.use(language, { reload: false });
      return;
    }
    this.busy.set(true);
    if (this.session.session()) {
      // Best effort: if it fails, StayContext re-syncs the session language on the next load.
      await this.api.updatePreferences({ language: toApiLanguage(language) }).catch(() => null);
    }
    this.i18n.use(language);
  }
}
