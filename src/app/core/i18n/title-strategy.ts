import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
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

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const key = this.buildTitle(snapshot) as TranslationKey | undefined;
    this.title.setTitle(key ? `${this.i18n.t(key)} · Hapu` : 'Hapu');
  }
}
