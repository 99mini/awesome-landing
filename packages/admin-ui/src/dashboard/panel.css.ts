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

// 접기 버튼 — 제목 글자 그대로, 앞에 ▸ 표시
export const toggle = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  maxWidth: "100%",
  padding: 0,
  border: "none",
  background: "none",
  color: "inherit",
  font: "inherit",
  textAlign: "start",
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});

// ▸ 모양을 테두리로 — 펴면 아래로 (동작 줄이기에서는 바로)
export const mark = style({
  flex: "none",
  width: 6,
  height: 6,
  borderInlineEnd: "2px solid currentColor",
  borderBlockEnd: "2px solid currentColor",
  transform: "rotate(-45deg)",
  transition: "transform 150ms",
  selectors: {
    [`${toggle}[aria-expanded="true"] &`]: { transform: "rotate(45deg)" },
    "&:dir(rtl)": { transform: "rotate(135deg)" },
  },
  "@media": { "(prefers-reduced-motion: reduce)": { transition: "none" } },
});
