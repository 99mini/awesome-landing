import { createVar, fallbackVar, style, type StyleRule } from "@vanilla-extract/css";

/**
 * Open/close transition of a floating box (`data-state` from usePresence, `data-side` the side used):
 * it grows from the side facing its anchor and slides a little toward it.
 * Tune it per component by setting these variables on its own class.
 */
export const scale = createVar();
export const enter = createVar();
/** Easing of the growth when opening; opacity always eases out */
export const easing = createVar();

const NUDGE = { top: "0, 4px", bottom: "0, -4px", left: "4px, 0", right: "-4px, 0" };
const ORIGIN = { top: "50% 100%", bottom: "50% 0%", left: "100% 50%", right: "0% 50%" };

const selectors: NonNullable<StyleRule["selectors"]> = {
  '&[data-state="closed"]': {
    opacity: 0,
    // 사라지는 동안 눌리지 않게
    pointerEvents: "none",
    transitionDuration: "140ms",
    transitionTimingFunction: "ease-in",
  },
};
for (const side of Object.keys(NUDGE) as (keyof typeof NUDGE)[]) {
  selectors[`&[data-side="${side}"]`] = { transformOrigin: ORIGIN[side] };
  selectors[`&[data-state="closed"][data-side="${side}"]`] = {
    transform: `translate(${NUDGE[side]}) scale(${fallbackVar(scale, "0.95")})`,
  };
}

export const transition = style({
  transitionProperty: "opacity, transform",
  transitionDuration: fallbackVar(enter, "200ms"),
  transitionTimingFunction: `ease-out, ${fallbackVar(easing, "ease-out")}`,
  selectors,
  "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
});

/** App-level reduced motion (MotionConfig) — declared after transition so it wins */
export const still = style({ transition: "none" });
