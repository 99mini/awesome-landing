import { createVar, style } from "@vanilla-extract/css";

/** Structural styles only; set the gap with className */
export const columnsVar = createVar();
export const spanVar = createVar();
// 지금 폭에서 쓰는 열 수 — 아이템의 span 을 이 값으로 자른다 (넘치면 암시적 열이 생겨 가로로 넘친다)
const cols = createVar();

export const container = style({ containerType: "inline-size", minWidth: 0 });

export const grid = style({
  vars: { [cols]: "1" },
  display: "grid",
  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
  gap: 16,
  "@container": {
    "(min-width: 560px)": { vars: { [cols]: `min(${columnsVar}, 2)` } },
    "(min-width: 900px)": { vars: { [cols]: columnsVar } },
  },
});

export const item = style({
  minWidth: 0,
  gridColumn: `span min(${spanVar}, ${cols})`,
});
