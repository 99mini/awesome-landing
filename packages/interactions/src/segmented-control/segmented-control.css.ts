import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Give the track, options and thumb their look with the className props.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
export const root = style({
  position: "relative",
  display: "inline-flex",
  minWidth: 0,
  margin: 0,
});

globalStyle(`:where(${root})`, {
  gap: 4,
  padding: 4,
  border: "1px solid currentColor",
  borderRadius: 999,
});

/** The group name, read by screen readers only (it is the fieldset's legend) */
export const legend = style({
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
});

export const option = style({
  position: "relative",
  display: "inline-grid",
  placeItems: "center",
  cursor: "pointer",
  userSelect: "none",
  selectors: {
    "&[data-disabled]": { cursor: "not-allowed" },
    // 포커스 표시는 숨긴 라디오 대신 칸에
    "&:has(:focus-visible)": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

globalStyle(`:where(${option})`, {
  padding: "8px 16px",
  borderRadius: 999,
});

// 꺼진 칸은 글자색과 취소선으로 (투명도만으로는 구분이 약하다)
globalStyle(`:where(${option}[data-disabled])`, {
  color: "GrayText",
  textDecoration: "line-through",
});

/** The real radio button: invisible but still focusable and clickable through its label */
export const input = style({
  position: "absolute",
  inset: 0,
  margin: 0,
  opacity: 0,
  cursor: "inherit",
});

export const thumb = style({
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
});

globalStyle(`:where(${thumb})`, {
  borderRadius: 999,
  background: "color-mix(in oklab, currentColor 14%, transparent)",
});

// 배경 위에 글자가 오도록
export const text = style({ position: "relative", zIndex: 1, pointerEvents: "none" });
