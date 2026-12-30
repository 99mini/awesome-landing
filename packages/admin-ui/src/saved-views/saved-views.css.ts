import { globalStyle, style } from "@vanilla-extract/css";

// 줄을 바꿔 감싼다 — 가로 스크롤로 보기를 숨기지 않는다
export const root = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 6,
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
});

export const view = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  maxWidth: "100%",
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${view})`, {
  padding: "4px 10px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 999,
  background: "none",
  color: "inherit",
  font: "inherit",
});

// 눌린 보기는 면을 채운다 — 색만이 아니라 aria-pressed 와 함께 굵기로도
globalStyle(`:where(${view}[aria-pressed="true"])`, {
  background: "color-mix(in oklab, CanvasText 10%, transparent)",
  borderColor: "CanvasText",
  fontWeight: 600,
});

export const count = style({ fontVariantNumeric: "tabular-nums" });

globalStyle(`:where(${count})`, {
  color: "color-mix(in oklab, currentColor 72%, transparent)",
});

export const save = style({});
globalStyle(`:where(${save})`, { borderStyle: "dashed" });
