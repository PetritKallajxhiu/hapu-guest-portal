import { Component } from '@angular/core';
import { LanguageSwitcher } from './language-switcher';
import { SkipLink } from './skip-link';

/** Frame for screens outside a stay (opening a link, session messages): brand, language, content. */
@Component({
  selector: 'app-plain-layout',
  imports: [LanguageSwitcher, SkipLink],
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    <app-skip-link />
    <header class="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
      <span class="font-serif text-2xl text-brand-800" translate="no">Hapu</span>
      <app-language-switcher />
    </header>
    <main
      id="main"
      tabindex="-1"
      class="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-12 outline-none"
    >
      <ng-content />
    </main>
  `,
})
export class PlainLayout {}
