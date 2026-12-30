import { globalStyle, style } from "@vanilla-extract/css";

export const trigger = style({ cursor: "pointer" });
globalStyle(`:where(${trigger})`, {
  minWidth: 32,
  minHeight: 32,
  padding: "0 8px",
  border: "1px solid transparent",
  borderRadius: 6,
  background: "none",
  color: "inherit",
  font: "inherit",
  lineHeight: 1,
});
globalStyle(`:where(${trigger}:hover, ${trigger}[aria-expanded="true"])`, {
  borderColor: "color-mix(in oklab, CanvasText 24%, transparent)",
});

// 맨 위 층(popover)에 뜬다 — 위치는 버튼을 재어 left · top 으로
export const menu = style({
  position: "fixed",
  inset: "auto",
  margin: 0,
  display: "flex",
  flexDirection: "column",
  minWidth: 160,
  maxWidth: "min(320px, calc(100% - 16px))",
  selectors: { "&:not(:popover-open)": { display: "none" } },
});
globalStyle(`:where(${menu})`, {
  padding: 4,
  border: "1px solid color-mix(in oklab, CanvasText 20%, transparent)",
  borderRadius: 8,
  background: "Canvas",
  color: "CanvasText",
  boxShadow: "0 4px 16px color-mix(in oklab, CanvasText 14%, transparent)",
});

export const item = style({ cursor: "pointer", textAlign: "start" });
globalStyle(`:where(${item})`, {
  padding: "6px 8px",
  border: "none",
  borderRadius: 4,
  background: "none",
  color: "inherit",
  font: "inherit",
});
globalStyle(`:where(${item}:hover, ${item}:focus-visible)`, {
  background: "color-mix(in oklab, CanvasText 8%, transparent)",
});
globalStyle(`:where(${item}[aria-disabled="true"])`, { opacity: 0.5, cursor: "not-allowed" });

// 묶음 사이 구분선
export const separator = style({ height: 1, marginBlock: 4, marginInline: 0, border: 0 });

globalStyle(`:where(${separator})`, {
  background: "color-mix(in oklab, CanvasText 14%, transparent)",
});
