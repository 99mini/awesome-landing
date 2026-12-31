import { globalStyle, style } from "@vanilla-extract/css";

/** Structural styles only; defaults in :where() so your classes win */
export const panel = style({ minWidth: 180 });

export const list = style({ display: "grid", gap: 4, margin: 0, padding: 0, listStyle: "none" });

export const option = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  cursor: "pointer",
  selectors: { "&:has(:disabled)": { cursor: "default" } },
});

globalStyle(`:where(${option})`, { padding: "4px 0" });

export const checkbox = style({
  margin: 0,
  cursor: "inherit",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

// 열 한 줄 — 체크박스와 이름, 끝에 옮기기 버튼
export const row = style({ display: "flex", alignItems: "center", gap: 8 });
globalStyle(`${row} > ${option}`, { flex: 1, minWidth: 0 });

export const moves = style({ display: "flex", gap: 2 });

export const move = style({
  display: "grid",
  placeItems: "center",
  minWidth: 24,
  minHeight: 24,
  cursor: "pointer",
  selectors: {
    "&:disabled": { cursor: "default" },
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

export const reset = style({
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

globalStyle(`:where(${reset})`, {
  marginBlockStart: 8,
  padding: "4px 0",
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
  textDecoration: "underline",
  textUnderlineOffset: 3,
});
