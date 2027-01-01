import { style } from "@vanilla-extract/css";

export const stack = style({
  position: "relative",
  display: "grid",
});

/** Stacks every card in the same cell */
export const card = style({
  gridArea: "1 / 1",
  cursor: "grab",
  touchAction: "pan-y",
  userSelect: "none",
  selectors: {
    "&:active": { cursor: "grabbing" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});
