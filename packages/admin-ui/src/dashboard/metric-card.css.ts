import { globalStyle, keyframes, style } from "@vanilla-extract/css";

/** Structural styles only; color the delta with [data-trend] / [data-sentiment] */
export const root = style({ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 });

globalStyle(`:where(${root})`, {
  padding: 16,
  border: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
  borderRadius: 8,
});

export const list = style({ display: "grid", gap: 4, margin: 0 });

export const label = style({ overflowWrap: "break-word" });

export const value = style({
  margin: 0,
  fontVariantNumeric: "tabular-nums",
  overflowWrap: "anywhere",
});

globalStyle(`:where(${value})`, { fontSize: "1.75em", fontWeight: 600, lineHeight: 1.2 });

export const delta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: 4,
  margin: 0,
  fontVariantNumeric: "tabular-nums",
});

export const comparison = style({});

globalStyle(`:where(${comparison})`, { marginInlineStart: 4 });

// 불러오는 중 — 값 글자와 같은 줄 높이(1lh)의 막대, 천천히 깜빡인다 (동작 줄이기에서는 멈춘다)
const pulse = keyframes({ "50%": { opacity: 0.45 } });

export const placeholder = style({
  display: "inline-block",
  verticalAlign: "top",
  width: "5ch",
  height: "1lh",
  borderRadius: 4,
  animation: `${pulse} 1.6s ease-in-out infinite`,
  "@media": { "(prefers-reduced-motion: reduce)": { animation: "none" } },
});

globalStyle(`:where(${placeholder})`, {
  background: "color-mix(in oklab, currentColor 14%, transparent)",
});
