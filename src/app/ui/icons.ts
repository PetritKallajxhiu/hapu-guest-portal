import type { Provider } from '@angular/core';
import { provideIcons, provideNgIconsConfig, withContentSecurityPolicy } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideBan,
  lucideBookOpen,
  lucideCalendarClock,
  lucideCalendarX,
  lucideCamera,
  lucideCheck,
  lucideChevronRight,
  lucideCircle,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideCircleDot,
  lucideCircleHelp,
  lucideCircleMinus,
  lucideClipboardCheck,
  lucideClock,
  lucideCompass,
  lucideConciergeBell,
  lucideCopy,
  lucideDoorOpen,
  lucideExternalLink,
  lucideEye,
  lucideEyeOff,
  lucideHouse,
  lucideIdCard,
  lucideImage,
  lucideInbox,
  lucideInfo,
  lucideKeyRound,
  lucideLanguages,
  lucideLink,
  lucideLockOpen,
  lucideLogOut,
  lucideMail,
  lucideMapPin,
  lucideMessageCircle,
  lucideOctagonAlert,
  lucidePencil,
  lucidePhone,
  lucideRefreshCw,
  lucideShieldCheck,
  lucideSiren,
  lucideTrash2,
  lucideTriangleAlert,
  lucideUserPlus,
  lucideWifi,
  lucideWifiOff,
  lucideX,
} from '@ng-icons/lucide';

/**
 * Every icon the portal renders, registered once app-wide. Use them as
 * `<ng-icon name="lucideKeyRound" aria-hidden="true" />`; add new icons
 * here (and only here) so the bundle carries just what we use. Icons are
 * always decorative: the text next to them says the same thing.
 */
export const APP_ICONS = {
  lucideArrowLeft,
  lucideBan,
  lucideBookOpen,
  lucideCalendarClock,
  lucideCalendarX,
  lucideCamera,
  lucideCheck,
  lucideChevronRight,
  lucideCircle,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideCircleDot,
  lucideCircleHelp,
  lucideCircleMinus,
  lucideClipboardCheck,
  lucideClock,
  lucideCompass,
  lucideConciergeBell,
  lucideCopy,
  lucideDoorOpen,
  lucideExternalLink,
  lucideEye,
  lucideEyeOff,
  lucideHouse,
  lucideIdCard,
  lucideImage,
  lucideInbox,
  lucideInfo,
  lucideKeyRound,
  lucideLanguages,
  lucideLink,
  lucideLockOpen,
  lucideLogOut,
  lucideMail,
  lucideMapPin,
  lucideMessageCircle,
  lucideOctagonAlert,
  lucidePencil,
  lucidePhone,
  lucideRefreshCw,
  lucideShieldCheck,
  lucideSiren,
  lucideTrash2,
  lucideTriangleAlert,
  lucideUserPlus,
  lucideWifi,
  lucideWifiOff,
  lucideX,
} as const;

export type AppIcon = keyof typeof APP_ICONS;

/**
 * The single app-wide icon provider (registered in app.config.ts). Lucide
 * SVGs carry `style` attributes, which the portal's CSP (no inline styles)
 * would block; the CSP feature moves them to CSSOM properties instead.
 */
export function provideAppIcons(): Provider[] {
  return [...provideIcons(APP_ICONS), ...provideNgIconsConfig({}, withContentSecurityPolicy())];
}
