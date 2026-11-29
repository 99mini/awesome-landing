import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Give the panel its color and corners with panelClassName, and the active row its background with --palette-highlight.
 * Resets are wrapped in :where() so classes you pass always win.
 */
export const root = style({
  display: "contents",
});

export const trigger = style({
  cursor: "pointer",
  selectors: {
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 3 },
  },
});

globalStyle(`:where(${trigger})`, {
  font: "inherit",
  color: "inherit",
});

/** Covers the nearest positioned ancestor */
export const layer = style({
  position: "absolute",
  inset: 0,
  zIndex: 20,
  display: "grid",
  alignItems: "start",
  justifyItems: "center",
  padding: 12,
});

/** Above the whole page, near the top */
export const layerFixed = style([
  layer,
  // 사이트 헤더·사이드바(보통 z-40~50)보다 위에 — 바꾸려면 :root 에 --palette-layer-z
  { position: "fixed", zIndex: "var(--palette-layer-z, 1000)", paddingTop: "max(12px, 12vh)" },
]);

export const backdrop = style({
  position: "absolute",
  inset: 0,
  background: "var(--palette-backdrop, color-mix(in oklab, Canvas 55%, transparent))",
});

export const panel = style({
  position: "relative",
  display: "grid",
  width: "min(340px, 100%)",
  overflow: "hidden",
});

globalStyle(`:where(${panel})`, {
  borderRadius: 12,
  background: "Canvas",
  color: "CanvasText",
  boxShadow: "0 8px 24px color-mix(in oklab, CanvasText 18%, transparent)",
});

export const input = style({
  width: "100%",
  height: 44,
  padding: "0 16px",
  border: 0,
  borderBottom: "1px solid color-mix(in oklab, currentColor 18%, transparent)",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  outline: "none",
  selectors: {
    "&::placeholder": { color: "inherit", opacity: 0.7 },
  },
});

export const list = style({
  display: "grid",
  // 긴 목록은 --palette-list-height 로 늘린다
  maxHeight: "var(--palette-list-height, 176px)",
  padding: 4,
  overflowY: "auto",
  overscrollBehavior: "contain",
});

export const groupLabel = style({
  padding: "8px 12px 4px",
  fontSize: "0.8em",
  opacity: 0.75,
});

export const option = style({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: 12,
  height: 36,
  padding: "0 12px",
  cursor: "pointer",
});

export const highlight = style({
  position: "absolute",
  inset: 0,
  borderRadius: 8,
  background: "var(--palette-highlight, color-mix(in oklab, currentColor 12%, transparent))",
});

export const label = style({
  position: "relative",
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const hint = style({
  position: "relative",
  fontSize: "0.85em",
  opacity: 0.75,
});

export const chevron = style({ position: "relative", flexShrink: 0, opacity: 0.75 });

/** The submenu you are in, with a button back */
export const crumbs = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  padding: "8px 12px 0",
  fontSize: "0.85em",
});

export const back = style({
  display: "grid",
  placeItems: "center",
  width: 28,
  height: 28,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${back})`, {
  padding: 0,
  border: "1px solid currentColor",
  borderRadius: 999,
  background: "transparent",
  color: "inherit",
});

export const crumbLabel = style({ opacity: 0.8, fontWeight: 600 });

export const empty = style({
  margin: 0,
  padding: 16,
  opacity: 0.75,
});

/** The part of a label that matched the query. Bold by default (color via markClassName or --palette-mark, zero specificity) */
export const mark = style({});

globalStyle(`:where(${mark})`, {
  background: "transparent",
  color: "var(--palette-mark, inherit)",
  fontWeight: 600,
});
