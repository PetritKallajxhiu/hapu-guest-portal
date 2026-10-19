import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type {
  ConciergeSectionKey,
  GuestGuideHiddenReason,
  GuestRecommendation,
} from '@hapu/guest-contracts';
import { NgIcon } from '@ng-icons/core';
import { focusPageHeading } from '../../core/a11y/page-focus';
import { GuestApi } from '../../core/api/guest-api';
import { Remote } from '../../core/api/remote';
import { I18n, type TranslationKey, TranslatePipe } from '../../core/i18n/i18n';
import { mapsHref, safeExternalUrl } from '../../core/links';
import { GuestSessionState } from '../../core/session/session-state';
import { HostLanguageNote } from '../../shell/host-language-note';
import { LoadError, StaleNotice } from '../../shell/load-error';
import { StatusView } from '../../shell/status-view';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Callout } from '../../ui/callout';
import { CopyField } from '../../ui/copy-field';
import { Skeleton } from '../../ui/skeleton';

/** What the guest is told about private sections they cannot see yet, by why. */
const HIDDEN_TEXT: Record<GuestGuideHiddenReason, TranslationKey> = {
  approval: 'guide.hidden',
  verification: 'guide.hiddenVerification',
  access_ended: 'guide.hiddenEnded',
  unavailable: 'guide.hiddenUnavailable',
};

/**
 * The text for why sections are withheld. A reason this build does not know
 * yet (an API released ahead of the portal that explains it) gets a neutral
 * text rather than breaking the page.
 */
function hiddenTextKey(reason: string | null | undefined): TranslationKey {
  if (!reason) return HIDDEN_TEXT.approval;
  return Object.hasOwn(HIDDEN_TEXT, reason)
    ? HIDDEN_TEXT[reason as GuestGuideHiddenReason]
    : 'guide.hiddenOther';
}

/**
 * `/stay/guide`: the host's welcome, Wi-Fi with copy buttons, house rules and
 * the other sections, and recommendations. Host texts are plain text (line
 * breaks kept, never HTML) marked with the language they were written in.
 */
@Component({
  selector: 'app-guide-page',
  imports: [
    Badge,
    Button,
    Callout,
    CopyField,
    HostLanguageNote,
    LoadError,
    NgIcon,
    RouterLink,
    Skeleton,
    StaleNotice,
    StatusView,
    TranslatePipe,
  ],
  templateUrl: './guide-page.html',
})
export class GuidePage {
  private readonly api = inject(GuestApi);
  private readonly i18n = inject(I18n);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly session = inject(GuestSessionState);

  protected readonly concierge = new Remote(() => this.api.concierge());
  protected readonly contentLanguage = this.session.contentLanguage;

  protected readonly empty = computed(() => {
    const c = this.concierge.value();
    return !!c && !c.welcome.trim() && !c.wifi && !c.sections.length && !c.recommendations.length;
  });

  protected readonly hiddenText = computed(() => {
    const concierge = this.concierge.value();
    const hidden = concierge?.hiddenUntilApproval ?? [];
    if (!hidden.length) return null;
    const names = hidden.map((key) => this.i18n.t(this.sectionKey(key)));
    const list = this.i18n.list(names);
    return this.i18n.t(hiddenTextKey(concierge?.hiddenReason), { sections: list });
  });

  constructor() {
    void this.concierge.load();
    // Links like /stay/guide#guide-checkout land on that section once it is rendered.
    let landed = false;
    effect(() => {
      if (landed || !this.concierge.value()) return;
      landed = true;
      const fragment = this.route.snapshot.fragment;
      if (!fragment) return;
      afterNextRender(
        {
          read: () => {
            const main = this.host.closest('main');
            const target = this.host.querySelector(`[id="${CSS.escape(fragment)}"]`);
            if (main && target) {
              target.scrollIntoView({ block: 'start' });
              focusPageHeading(main, fragment);
            }
          },
        },
        { injector: this.injector },
      );
    });
  }

  protected load(): void {
    void this.concierge.load();
  }

  protected sectionKey(key: ConciergeSectionKey): TranslationKey {
    return `guide.sections.${key}`;
  }

  protected categoryKey(category: GuestRecommendation['category']): TranslationKey {
    return `guide.recommendations.categories.${category}`;
  }

  protected website(recommendation: GuestRecommendation): string | null {
    return safeExternalUrl(recommendation.url);
  }

  protected map(recommendation: GuestRecommendation): string | null {
    return mapsHref(recommendation.location);
  }
}
