import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Give it a look with className, panelClassName and chipClassName.
 * Defaults are wrapped in :where() for zero specificity, so classes you pass always win.
 */
const focusRing = {
  "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
} as const;

const GAP = 8;
const line = "1px solid color-mix(in oklab, CanvasText 24%, transparent)";

export const root = style({ display: "flex", flexDirection: "column", gap: GAP, minWidth: 0 });

export const controls = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: GAP,
  minWidth: 0,
});

// 검색은 남는 폭을 가져가되, 줄이 바뀌면 한 줄을 다 쓴다
export const search = style({ flex: "1 1 200px", minWidth: 0, selectors: focusRing });

export const trigger = style({});
export const triggerContent = style({ whiteSpace: "nowrap" });

globalStyle(`:where(${search}, ${trigger})`, {
  font: "inherit",
  color: "inherit",
  padding: "6px 12px",
  border: line,
  borderRadius: 6,
  background: "Canvas",
});

export const panel = style({ minWidth: 200 });

export const fieldset = style({ display: "grid", gap: 4, margin: 0, padding: 0, border: 0 });

export const legend = style({ padding: 0, fontWeight: 600 });

globalStyle(`:where(${legend})`, { marginBlockEnd: 4 });

export const check = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  cursor: "pointer",
});

globalStyle(`:where(${check})`, { padding: "4px 0" });

export const checkbox = style({ margin: 0, cursor: "inherit", selectors: focusRing });

export const chips = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: GAP,
  margin: 0,
  padding: 0,
  listStyle: "none",
  // 켜진 필터가 없으면 비어 있다 — 목록은 남겨 두고 간격만 없앤다
  selectors: { "&[data-empty]": { marginBlockStart: -GAP } },
});

export const chip = style({ display: "inline-flex", alignItems: "center", gap: 4 });

globalStyle(`:where(${chip})`, {
  paddingBlock: 2,
  paddingInline: "10px 2px",
  border: line,
  borderRadius: 999,
});

export const chipRemove = style({
  display: "inline-grid",
  placeItems: "center",
  cursor: "pointer",
  selectors: focusRing,
});

// 누르기 쉬운 크기 (24px)
globalStyle(`:where(${chipRemove})`, {
  inlineSize: 24,
  blockSize: 24,
  padding: 0,
  border: 0,
  borderRadius: 999,
  background: "none",
  font: "inherit",
  color: "inherit",
});

export const clearAll = style({ cursor: "pointer", selectors: focusRing });

globalStyle(`:where(${clearAll})`, {
  padding: "2px 4px",
  border: 0,
  background: "none",
  font: "inherit",
  color: "inherit",
  textDecoration: "underline",
});

// 숫자 범위 — 최소 · 최대 두 칸을 나란히
export const numberRange = style({ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 });

export const numberField = style({ display: "grid", gap: 4, minWidth: 0 });

export const numberInput = style({ minWidth: 0, width: "100%", selectors: focusRing });

globalStyle(`:where(${numberInput})`, {
  padding: "6px 8px",
  border: "1px solid color-mix(in oklab, CanvasText 32%, transparent)",
  borderRadius: 6,
  background: "Canvas",
  color: "inherit",
  font: "inherit",
});
