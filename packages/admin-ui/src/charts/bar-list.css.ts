import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({
  display: "grid",
  gap: 12,
  margin: 0,
  padding: 0,
  listStyle: "none",
  minWidth: 0,
});

// 이름 | 값 한 줄, 그 아래 막대가 두 칸을 채운다
export const item = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  alignItems: "baseline",
  columnGap: 12,
  rowGap: 4,
});

export const name = style({ minWidth: 0, overflowWrap: "break-word" });

export const value = style({ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" });

// 막대는 보조 — 값은 글자가 말한다. 시작점이 기준선이고 끝만 둥글다 (dataviz 막대 규칙)
export const track = style({ gridColumn: "1 / -1", display: "block", height: 6 });

export const bar = style({
  display: "block",
  height: "100%",
  inlineSize: "calc(var(--bar-share) * 100%)",
  borderStartEndRadius: 4,
  borderEndEndRadius: 4,
  background: "var(--bar-list-color, var(--chart-1))",
});

export const empty = style({ margin: 0 });
globalStyle(`:where(${empty})`, { color: "color-mix(in oklab, currentColor 72%, transparent)" });
