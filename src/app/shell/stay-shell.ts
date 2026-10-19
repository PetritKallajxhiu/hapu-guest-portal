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
import {
  NavigationEnd,
  NavigationStart,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { focusPageHeading, focusQuietly } from '../core/a11y/page-focus';
import { type TranslationKey, TranslatePipe } from '../core/i18n/i18n';
import { TranslatedTitleStrategy } from '../core/i18n/title-strategy';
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
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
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

    // Arriving from a guest link, focus waits on <main> while the stay loads;
    // once the page is there, it moves on to the page's heading.
    let hadStay = false;
    effect(() => {
      const arrived = this.stay.value() !== null;
      if (arrived && !hadStay) {
        afterNextRender(
          {
            read: () => {
              const main = this.main()?.nativeElement;
              if (main && main.ownerDocument.activeElement === main) focusPageHeading(main);
            },
          },
          { injector: this.injector },
        );
      }
      hadStay = arrived;
    });

    // When the session ends mid-visit the whole frame is replaced (and the
    // focused control with it): focus moves to the message's heading.
    const titles = inject(TranslatedTitleStrategy);
    effect(() => {
      const problem = this.problem();
      if (!problem) return;
      titles.show(`session.problems.${problem}.title`);
      afterNextRender(
        {
          read: () => {
            const heading = this.host.querySelector<HTMLElement>('h1');
            if (heading) focusQuietly(heading);
          },
        },
        { injector: this.injector },
      );
    });

    // After in-app navigation (not the page load itself), move focus to the
    // new page's heading. Focus still resting on the control that started the
    // navigation is stale (a reused page such as the next guest's form keeps
    // its "Save and continue" button) and is moved as well.
    const router = inject(Router);
    let focusBefore: Element | null = null;
    router.events.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((event) => {
      if (event instanceof NavigationStart) focusBefore = this.host.ownerDocument.activeElement;
      if (!(event instanceof NavigationEnd) || event.id === 1) return;
      const fragment = router.parseUrl(event.urlAfterRedirects).fragment;
      const stale = focusBefore;
      afterNextRender(
        {
          read: () => {
            const main = this.main()?.nativeElement;
            if (main) focusPageHeading(main, fragment, stale);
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
