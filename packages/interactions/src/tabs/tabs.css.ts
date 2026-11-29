import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Give the tabs, indicator and panel their look with the className props.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
export const root = style({
  display: "flex",
  flexDirection: "column",
  selectors: { '&[data-orientation="vertical"]': { flexDirection: "row" } },
});

export const list = style({
  display: "flex",
  selectors: { '[data-orientation="vertical"] > &': { flexDirection: "column" } },
});

export const tab = style({
  position: "relative",
  cursor: "pointer",
  selectors: {
    "&:disabled": { cursor: "not-allowed" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 },
  },
});

globalStyle(`:where(${tab})`, {
  padding: "12px 16px",
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
});

// 꺼진 탭은 글자색과 커서로 (투명도만으로는 구분이 약하다)
globalStyle(`:where(${tab}:disabled)`, {
  color: "GrayText",
  textDecoration: "line-through",
});

// 표시줄 위에 글자가 오도록
export const tabLabel = style({ position: "relative", zIndex: 1 });

export const indicator = style({
  position: "absolute",
  pointerEvents: "none",
});

globalStyle(`:where(${indicator})`, {
  insetInline: 0,
  bottom: 0,
  height: 2,
  background: "currentColor",
});

globalStyle(`:where([data-orientation="vertical"]) :where(${indicator})`, {
  insetInline: "auto 0",
  insetBlock: 0,
  width: 2,
  height: "auto",
});

export const panel = style({
  minWidth: 0,
  flex: 1,
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});
