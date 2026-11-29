import { style } from "@vanilla-extract/css";

export const root = style({
  display: "inline",
});

/** A word stays one unbreakable piece */
export const word = style({
  display: "inline-block",
  whiteSpace: "nowrap",
});

export const char = style({
  display: "inline-block",
});
