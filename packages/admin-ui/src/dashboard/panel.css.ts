import { globalStyle, style } from "@vanilla-extract/css";

/** Structural styles only; defaults in :where() so your classes win */
export const root = style({ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 });

globalStyle(`:where(${root})`, {
  padding: 16,
  border: "1px solid color-mix(in oklab, CanvasText 14%, transparent)",
  borderRadius: 8,
});

export const head = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: 8,
});

export const text = style({ display: "grid", gap: 2, flex: "1 1 200px", minWidth: 0 });

export const title = style({ margin: 0, overflowWrap: "break-word" });

globalStyle(`:where(${title})`, { fontSize: "1em" });

export const description = style({ margin: 0 });

export const actions = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 });

// 표처럼 넓은 내용은 패널 안에서 스크롤된다
export const body = style({ flex: 1, minWidth: 0 });
