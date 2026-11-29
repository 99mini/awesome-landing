import { style } from "@vanilla-extract/css";

/** Override the perspective distance with `--tilt-perspective` */
export const viewport = style({
  perspective: "var(--tilt-perspective, 800px)",
});

export const card = style({
  transformStyle: "preserve-3d",
});
