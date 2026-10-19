/** Focuses a non-interactive element (a heading) without scrolling or drawing a ring. */
export function focusQuietly(element: HTMLElement, preventScroll = true): void {
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
  if (element.tabIndex < 0) element.classList.add('outline-none');
  element.focus({ preventScroll });
}

/**
 * After an in-app navigation, keyboard and screen-reader users land where
 * sighted users look: the section named by the URL fragment
 * (`/stay/guide#guide-checkout`), else the new page's h1. Focus already inside
 * the new content (an autofocused field) is left alone, unless it is
 * `staleFocus`: the element that was focused before the navigation started.
 */
export function focusPageHeading(
  main: HTMLElement,
  fragment: string | null = null,
  staleFocus: Element | null = null,
): void {
  if (fragment) {
    const target = main.ownerDocument.getElementById(fragment);
    if (target && main.contains(target)) {
      const heading = target.matches('h1, h2, h3')
        ? target
        : (target.querySelector<HTMLElement>('h1, h2, h3') ?? target);
      focusQuietly(heading, false);
      return;
    }
  }
  const active = main.ownerDocument.activeElement;
  if (active && active !== main && active !== staleFocus && main.contains(active)) return;
  focusQuietly(main.querySelector<HTMLElement>('h1') ?? main);
}
