import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { filter, skip } from 'rxjs';
import { focusPageHeading } from '../core/a11y/page-focus';
import { type TranslationKey, TranslatePipe } from '../core/i18n/i18n';
import { Connectivity } from '../core/net/connectivity';
import { GuestSessionState } from '../core/session/session-state';
import { StayContext } from '../core/stay/stay-context';
import type { AppIcon } from '../ui/icons';
import { Skeleton } from '../ui/skeleton';
import { LanguageSwitcher } from './language-switcher';
import { LoadError } from './load-error';
import { PlainLayout } from './plain-layout';
import { SessionProblemView } from './session-problem';
import { SimulatedBanner } from './simulated-banner';
import { SkipLink } from './skip-link';

interface NavItem {
  readonly path: string;
  readonly label: TranslationKey;
  readonly icon: AppIcon;
  readonly exact: boolean;
}

const NAV: readonly NavItem[] = [
  { path: '/stay', label: 'common.nav.home', icon: 'lucideHouse', exact: true },
  {
    path: '/stay/check-in',
    label: 'common.nav.checkIn',
    icon: 'lucideClipboardCheck',
    exact: false,
  },
  { path: '/stay/access', label: 'common.nav.access', icon: 'lucideKeyRound', exact: false },
  { path: '/stay/guide', label: 'common.nav.guide', icon: 'lucideBookOpen', exact: false },
  { path: '/stay/help', label: 'common.nav.help', icon: 'lucideCircleHelp', exact: false },
];

/**
 * Frame of every `/stay` page: property name and language at the top, the
 * five sections as a bottom bar on phones (a top bar on wide screens), the
 * demonstration banner for simulated doors, and an offline notice. Pages
 * render once the stay has loaded; when the session is over, the whole frame
 * is replaced by one clear message.
 */
@Component({
  selector: 'app-stay-shell',
  imports: [
    LanguageSwitcher,
    LoadError,
    NgIcon,
    PlainLayout,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    SessionProblemView,
    SimulatedBanner,
    Skeleton,
    SkipLink,
    TranslatePipe,
  ],
  templateUrl: './stay-shell.html',
  styleUrl: './stay-shell.css',
})
export class StayShell {
  private readonly context = inject(StayContext);
  private readonly session = inject(GuestSessionState);
  private readonly injector = inject(Injector);
  private readonly main = viewChild<ElementRef<HTMLElement>>('main');

  protected readonly nav = NAV;
  protected readonly stay = this.context.stay;
  protected readonly problem = this.session.problem;
  protected readonly online = inject(Connectivity).online;
  protected readonly propertyName = computed(() => this.stay.value()?.property.name ?? null);
  protected readonly checkInNeeded = computed(
    () => this.stay.value()?.checkIn.actionRequired ?? false,
  );

  constructor() {
    void this.context.start();

    // Coming back online after a failed load: try again once, without a polling loop.
    let wasOnline = this.online();
    effect(() => {
      const online = this.online();
      if (online && !wasOnline && this.stay.error()) void this.context.refresh();
      wasOnline = online;
    });

    // After in-app navigation, move focus to the new page's heading.
    const router = inject(Router);
    router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((event) => {
        const fragment = router.parseUrl(event.urlAfterRedirects).fragment;
        afterNextRender(
          {
            read: () => {
              const main = this.main()?.nativeElement;
              if (main) focusPageHeading(main, fragment);
            },
          },
          { injector: this.injector },
        );
      });
  }

  protected retry(): void {
    void this.context.refresh();
  }
}
