import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({ display: "inline-flex", alignItems: "center", gap: 8 });

export const button = style({
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${button})`, {
  padding: "4px 8px",
  border: "1px solid color-mix(in oklab, CanvasText 24%, transparent)",
  borderRadius: 6,
  background: "none",
  color: "inherit",
  font: "inherit",
});

// 비어 있을 때도 자리는 차지하지 않는다 — 결과가 있을 때만 글자가 보인다
export const result = style({ whiteSpace: "nowrap" });

globalStyle(`:where(${result})`, { fontSize: "0.875em" });
