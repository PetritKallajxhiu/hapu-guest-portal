import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { GuestSessionState } from '../session/session-state';
import { I18n, type TranslationKey } from './i18n';

/**
 * Route `title`s are translation keys; the document title is
 * "<page> · Hapu" in the interface language, so the tab, the history list
 * and the screen reader's page announcement all match the visible heading.
 */
@Service()
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly i18n = inject(I18n);
  private readonly session = inject(GuestSessionState);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    // Under /stay, a session problem replaces every page (see StayShell), so it names the tab too.
    const problem = snapshot.url.startsWith('/stay') ? this.session.problem() : null;
    this.show(
      problem
        ? `session.problems.${problem}.title`
        : (this.buildTitle(snapshot) as TranslationKey | undefined),
    );
  }

  /**
   * For a page whose message changes without a navigation (a link that turns
   * out to be expired, a session that ends): the title follows the heading.
   */
  show(key: TranslationKey | null | undefined): void {
    this.title.setTitle(key ? `${this.i18n.t(key)} · Hapu` : 'Hapu');
  }
}
