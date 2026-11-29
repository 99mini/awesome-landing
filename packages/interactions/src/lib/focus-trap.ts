const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Elements reachable with Tab right now (hidden or inert ones excluded) */
export function tabbables(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.closest("[inert]") &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: false }),
  );
}

/**
 * Wraps Tab around at the ends of root so focus cannot leave a modal.
 * Call it from keydown (Tab).
 */
export function trapTab(event: KeyboardEvent, root: HTMLElement) {
  const list = tabbables(root);
  const first = list[0];
  const last = list.at(-1);
  if (!first || !last) {
    event.preventDefault();
    return;
  }
  const active = document.activeElement;
  const outside = !root.contains(active);
  if (event.shiftKey && (outside || active === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (outside || active === last)) {
    event.preventDefault();
    first.focus();
  }
}
