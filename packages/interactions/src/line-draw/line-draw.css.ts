import { style } from "@vanilla-extract/css";

/** Lines use currentColor; give each series its color with lineClassName */
export const root = style({
  display: "block",
  width: "100%",
  height: "auto",
  overflow: "visible",
});

export const grid = style({
  stroke: "currentColor",
  strokeOpacity: 0.1,
  strokeDasharray: "2 4",
});

export const line = style({
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

export const dot = style({
  fill: "currentColor",
});
