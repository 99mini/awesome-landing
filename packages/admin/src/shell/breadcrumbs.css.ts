import { style } from "@vanilla-extract/css";

/** Structural styles only; defaults in :where() so your classes win */
export const root = style({ minWidth: 0 });

export const list = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 6,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

// 구분자는 CSS 로 — 스크린 리더는 목록 항목으로 읽는다
export const item = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  minWidth: 0,
  overflowWrap: "anywhere",
  selectors: { "&:not(:last-child)::after": { content: '"/" / ""' } },
});

export const link = style({
  color: "inherit",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});
