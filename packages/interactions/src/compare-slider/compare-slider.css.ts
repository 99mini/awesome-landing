import { globalStyle, style } from "@vanilla-extract/css";

/** Structural styles only. Color the handle with handleClassName and the line with color (currentColor) */
export const root = style({
  position: "relative",
  display: "grid",
  overflow: "hidden",
  cursor: "ew-resize",
  // 세로 스크롤은 그대로 두고 가로 드래그만 받는다
  touchAction: "pan-y",
  userSelect: "none",
});

/** Stacks both views in the same cell */
export const layer = style({
  gridArea: "1 / 1",
  minWidth: 0,
});

/** Overlay holding the line and handle, full size and moved with transform */
export const track = style({
  gridArea: "1 / 1",
  position: "relative",
  pointerEvents: "none",
});

export const line = style({
  position: "absolute",
  top: 0,
  bottom: 0,
  left: -1,
  width: 2,
  background: "currentColor",
});

export const handle = style({
  position: "absolute",
  top: "50%",
  left: 0,
  display: "grid",
  placeItems: "center",
  width: 36,
  height: 36,
  borderRadius: 999,
  transform: "translate(-50%, -50%)",
  pointerEvents: "auto",
  cursor: "grab",
  selectors: {
    "&:active": { cursor: "grabbing" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 3 },
  },
});

globalStyle(`:where(${handle})`, {
  background: "Canvas",
  color: "CanvasText",
  border: "2px solid currentColor",
});
