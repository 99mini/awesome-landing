import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Set the height and colors with className; the bar takes `color` (currentColor).
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
export const track = style({
  position: "relative",
  overflow: "hidden",
});

globalStyle(`:where(${track})`, {
  height: 4,
  background: "color-mix(in oklab, currentColor 15%, transparent)",
});

export const bar = style({
  position: "absolute",
  inset: 0,
  transformOrigin: "0 50%",
  background: "currentColor",
});

/** The native <progress> screen readers read; invisible, covering the track so its box matches what is seen */
export const value = style({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  margin: 0,
  opacity: 0,
  appearance: "none",
});
