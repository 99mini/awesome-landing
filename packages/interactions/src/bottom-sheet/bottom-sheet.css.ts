import { createVar, globalStyle, style } from "@vanilla-extract/css";

/** Tallest snap point, as a fraction of the area */
export const heightVar = createVar();
/** How far the sheet sits below its tallest height (px) */
export const restVar = createVar();

/**
 * Structural styles only. Give the sheet, handle and backdrop their look with the className props.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 * Change the stacking order of a full-screen sheet with `--sheet-layer-z` on :root.
 */
const layer = { inset: 0, overflow: "hidden" } as const;

export const layerFixed = style({
  ...layer,
  position: "fixed",
  zIndex: "var(--sheet-layer-z, 1000)",
});
export const layerContained = style({ ...layer, position: "absolute", zIndex: 20 });

export const backdrop = style({ position: "absolute", inset: 0 });

globalStyle(`:where(${backdrop})`, {
  background: "var(--sheet-backdrop, color-mix(in oklab, Canvas 55%, transparent))",
});

export const sheet = style({
  position: "absolute",
  // <dialog> 기본 위치 해제 — 아래에 붙인다
  inset: "auto 0 0 0",
  display: "flex",
  flexDirection: "column",
  height: `calc(${heightVar} * 100%)`,
  width: "min(100%, var(--sheet-width, 640px))",
  maxWidth: "none",
  maxHeight: "none",
  margin: "0 auto",
  touchAction: "none",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 } },
});

globalStyle(`:where(${sheet})`, {
  padding: 0,
  border: 0,
  borderRadius: "16px 16px 0 0",
  background: "Canvas",
  color: "CanvasText",
});

export const header = style({
  position: "relative",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  minHeight: 44,
});

export const handle = style({
  display: "grid",
  placeItems: "center",
  width: "100%",
  minHeight: 44,
  cursor: "grab",
  touchAction: "none",
  selectors: {
    "&:active": { cursor: "grabbing" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -4 },
  },
});

globalStyle(`:where(${handle})`, {
  padding: 0,
  border: 0,
  background: "transparent",
  color: "inherit",
});

export const grip = style({
  width: 40,
  height: 5,
  borderRadius: 999,
  background: "currentColor",
  opacity: 0.45,
});

export const close = style({
  position: "absolute",
  top: 6,
  right: 8,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${close})`, {
  padding: "8px 12px",
  border: "1px solid currentColor",
  borderRadius: 999,
  background: "transparent",
  color: "inherit",
  font: "inherit",
  fontSize: "0.85rem",
});

export const content = style({
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  overscrollBehavior: "contain",
  // 낮은 높이에서 화면 밖에 걸린 만큼 — 끝까지 스크롤되게
  paddingBottom: restVar,
  // 내용은 세로 스크롤만 — 시트 끌기는 손잡이에서
  touchAction: "pan-y",
});
