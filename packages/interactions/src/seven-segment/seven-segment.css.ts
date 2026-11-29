import { style } from "@vanilla-extract/css";

/** Segments use currentColor; change the parent's color */
export const root = style({
  display: "block",
  maxWidth: "100%",
  overflow: "visible",
});

export const segment = style({
  fill: "currentColor",
});

export const on = style({
  fill: "currentColor",
});
