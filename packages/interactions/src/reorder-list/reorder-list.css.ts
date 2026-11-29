import { globalStyle, style } from "@vanilla-extract/css";

export const list = style({
  display: "grid",
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const item = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  position: "relative",
});

/** The handle turns off touch-action so touch drags instead of scrolling */
export const handle = style({
  display: "grid",
  placeItems: "center",
  width: 32,
  height: 32,
  padding: 0,
  cursor: "grab",
  touchAction: "none",
  selectors: {
    "&:active": { cursor: "grabbing" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

globalStyle(`:where(${handle})`, {
  border: 0,
  background: "transparent",
  color: "inherit",
});
