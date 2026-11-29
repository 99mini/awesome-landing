import { createVar, globalStyle, style } from "@vanilla-extract/css";
import { PADDING } from "./geometry.ts";

/** Photo width ÷ height */
export const aspectVar = createVar();
const padX = createVar();
const padY = createVar();

/**
 * Structural styles only. Shape the cells, buttons and backdrop with the className props.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
export const list = style({
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const trigger = style({
  display: "block",
  width: "100%",
  overflow: "hidden",
  cursor: "pointer",
  selectors: {
    "&[data-active]": { opacity: 0 },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 3 },
  },
});

globalStyle(`:where(${trigger})`, {
  padding: 0,
  border: 0,
  background: "transparent",
  font: "inherit",
  color: "inherit",
  textAlign: "inherit",
});

const layer = {
  inset: 0,
  width: "100%",
  height: "100%",
  maxWidth: "none",
  maxHeight: "none",
  margin: 0,
  padding: 0,
  border: 0,
  background: "transparent",
  overflow: "hidden",
  outline: "none",
  // 틀의 크기를 이 영역에 맞춘다 (cqw · cqh)
  containerType: "size",
} as const;

// 사이트 헤더(보통 z-40~50)보다 위에 — 바꾸려면 :root 에 --viewer-layer-z
export const layerFixed = style({
  ...layer,
  position: "fixed",
  zIndex: "var(--viewer-layer-z, 1000)",
});
export const layerContained = style({ ...layer, position: "absolute", zIndex: 20 });

export const backdrop = style({ position: "absolute", inset: 0 });

globalStyle(`:where(${backdrop})`, {
  background: "var(--viewer-backdrop, color-mix(in oklab, Canvas 85%, transparent))",
});

export const slide = style({
  position: "absolute",
  inset: 0,
  display: "grid",
  placeItems: "center",
  // Motion 이 드래그 축만 남기는 touch-action 을 인라인으로 준다 — 사진은 두 손가락 확대도 되게
  // 세로로 밀어 닫으므로 브라우저 스크롤은 넘기지 않는다 (두 손가락 확대만)
  touchAction: "pinch-zoom !important",
});

export const frame = style({
  vars: { [padX]: `${PADDING.wide.x}px`, [padY]: `${PADDING.wide.y}px` },
  width: `min(100cqw - 2 * ${padX}, (100cqh - 2 * ${padY}) * ${aspectVar})`,
  aspectRatio: aspectVar,
  "@container": {
    [`(width < ${PADDING.narrowBelow}px)`]: {
      vars: { [padX]: `${PADDING.narrow.x}px`, [padY]: `${PADDING.narrow.y}px` },
    },
  },
});

globalStyle(`:where(${frame} > *)`, {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "contain",
});

/** Lets empty space pass clicks through to the photo; only the buttons take them */
export const controls = style({
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
});

export const control = style({
  position: "absolute",
  display: "grid",
  placeItems: "center",
  width: 44,
  height: 44,
  pointerEvents: "auto",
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
  background: "Canvas",
  color: "CanvasText",
});

export const close = style({ top: 12, right: 12 });
export const zoomButton = style({ top: 12, right: 64 });

/** Wraps the content so it can zoom and pan inside the clipped frame */
export const zoom = style({
  width: "100%",
  height: "100%",
  selectors: {
    "&[data-zoomed]": { cursor: "grab" },
    "&[data-zoomed]:active": { cursor: "grabbing" },
  },
});

globalStyle(`:where(${zoom} > *)`, {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "contain",
});
export const previous = style({ top: "calc(50% - 22px)", left: 12 });
export const next = style({ top: "calc(50% - 22px)", right: 12 });

// 좁은 화면에서는 사진을 가리지 않게 아래 여백으로
for (const button of [previous, next]) {
  globalStyle(button, {
    "@container": {
      [`(width < ${PADDING.narrowBelow}px)`]: { top: "auto", bottom: 10 },
    },
  });
}

export const counter = style({
  position: "absolute",
  bottom: 20,
  left: "50%",
  margin: 0,
  transform: "translateX(-50%)",
  fontVariantNumeric: "tabular-nums",
});

globalStyle(`:where(${counter})`, {
  padding: "4px 12px",
  borderRadius: 999,
  background: "Canvas",
  color: "CanvasText",
});
