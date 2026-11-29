import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Slide width is `--carousel-slide` (default 85%) and the gap `--carousel-gap`.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
export const root = style({
  display: "grid",
  gap: 12,
  minWidth: 0,
});

export const track = style({
  display: "grid",
  gridAutoFlow: "column",
  gridAutoColumns: "var(--carousel-slide, 85%)",
  gap: "var(--carousel-gap, 12px)",
  margin: 0,
  padding: 0,
  listStyle: "none",
  overflowX: "auto",
  overscrollBehaviorX: "contain",
  scrollSnapType: "x mandatory",
  scrollbarWidth: "none",
  selectors: {
    "&::-webkit-scrollbar": { display: "none" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

export const slide = style({
  minWidth: 0,
  scrollSnapAlign: "start",
});

export const bar = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
});

export const progressTrack = style({
  flex: 1,
  height: 4,
  borderRadius: 999,
  overflow: "hidden",
  background: "color-mix(in oklab, currentColor 18%, transparent)",
});

export const progress = style({
  height: "100%",
  transformOrigin: "left",
});

globalStyle(`:where(${progress})`, { background: "currentColor" });

export const control = style({
  display: "grid",
  placeItems: "center",
  width: 40,
  height: 40,
  flexShrink: 0,
  cursor: "pointer",
  selectors: {
    "&[aria-disabled=true]": { opacity: 0.4, cursor: "default" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

globalStyle(`:where(${control})`, {
  padding: 0,
  border: "1px solid currentColor",
  borderRadius: 999,
  background: "transparent",
  color: "inherit",
});
