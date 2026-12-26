import type { StyleRule } from "@vanilla-extract/css";

interface FloatingTransition {
  /** Scale it grows from */
  scale: number;
  enter: string;
  exit: string;
  /** Easing of the growth when opening; opacity always eases out */
  easing: string;
}

type Selectors = NonNullable<StyleRule["selectors"]>;

const NUDGE = { top: "0, 4px", bottom: "0, -4px", left: "4px, 0", right: "-4px, 0" };
const ORIGIN = { top: "50% 100%", bottom: "50% 0%", left: "100% 50%", right: "0% 50%" };

/**
 * Open/close transition of a floating box (`data-state` from usePresence, `data-side` the side used):
 * it grows from the side facing its anchor and slides a little toward it.
 * Spread into a vanilla-extract `style()`; selectors and `@media` merge with yours via `selectors`.
 */
export function floatingTransition({ scale, enter, exit, easing }: FloatingTransition): {
  rule: StyleRule;
  selectors: Selectors;
} {
  const selectors: Selectors = {
    '&[data-state="closed"]': {
      opacity: 0,
      // 사라지는 동안 눌리지 않게
      pointerEvents: "none",
      transitionDuration: exit,
      transitionTimingFunction: "ease-in",
    },
  };
  for (const side of Object.keys(NUDGE) as (keyof typeof NUDGE)[]) {
    selectors[`&[data-side="${side}"]`] = { transformOrigin: ORIGIN[side] };
    selectors[`&[data-state="closed"][data-side="${side}"]`] = {
      transform: `translate(${NUDGE[side]}) scale(${scale})`,
    };
  }
  return {
    rule: {
      transitionProperty: "opacity, transform",
      transitionDuration: enter,
      transitionTimingFunction: `ease-out, ${easing}`,
      "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
    },
    selectors,
  };
}
