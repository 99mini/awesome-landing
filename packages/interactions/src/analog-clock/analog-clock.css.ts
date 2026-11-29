import { style } from "@vanilla-extract/css";

/** Colors follow currentColor, so the parent's color recolors the whole face. The second hand uses --clock-accent */
export const face = style({
  display: "block",
  overflow: "visible",
});

export const dial = style({
  fill: "none",
  stroke: "currentColor",
  strokeOpacity: 0.25,
  strokeWidth: 1,
});

const tick = {
  stroke: "currentColor",
  strokeLinecap: "round",
} as const;

export const tickMajor = style({ ...tick, strokeWidth: 2.5 });
export const tickMinor = style({ ...tick, strokeWidth: 1, strokeOpacity: 0.4 });

const hand = {
  stroke: "currentColor",
  strokeLinecap: "round",
} as const;

export const hourHand = style({ ...hand, strokeWidth: 6 });
export const minuteHand = style({ ...hand, strokeWidth: 4 });
export const secondHand = style({
  ...hand,
  stroke: "var(--clock-accent, currentColor)",
  strokeWidth: 1.5,
});

export const pin = style({
  fill: "var(--clock-accent, currentColor)",
});
