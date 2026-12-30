import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({ display: "grid", gap: 6, minWidth: 0 });

export const head = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  justifyContent: "space-between",
  columnGap: 12,
  minWidth: 0,
});

export const label = style({ minWidth: 0, overflowWrap: "break-word" });
globalStyle(`:where(${label})`, { fontWeight: 600 });

export const value = style({ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" });

// 막대 색: --meter-color (기본 글자색). tone 은 StatusBadge 와 같은 상태 색 — 없는 앱을 위해 기본값을 둔다
export const track = style({
  position: "relative",
  overflow: "hidden",
  vars: { "--meter-fill": "var(--meter-color, currentColor)" },
  selectors: {
    '&[data-tone="success"]': { vars: { "--meter-fill": "var(--status-success, #0ca30c)" } },
    '&[data-tone="warning"]': { vars: { "--meter-fill": "var(--status-warning, #fab219)" } },
    '&[data-tone="danger"]': { vars: { "--meter-fill": "var(--status-danger, #d03b3b)" } },
  },
});

// 얇은 트랙, 끝이 둥근 채움 (dataviz 막대 규칙)
globalStyle(`:where(${track})`, {
  height: 8,
  borderRadius: 4,
  background: "color-mix(in oklab, CanvasText 12%, transparent)",
});

export const fill = style({
  position: "absolute",
  inset: 0,
  background: "var(--meter-fill)",
  // 너비 대신 잘라 내기 — scaleX 는 둥근 끝까지 눌러 찌그러뜨린다. 오→왼 문서는 오른쪽에서 자란다
  clipPath: "inset(0 calc((1 - var(--meter-share)) * 100%) 0 0 round 4px)",
  selectors: {
    "&:dir(rtl)": { clipPath: "inset(0 0 0 calc((1 - var(--meter-share)) * 100%) round 4px)" },
  },
});

export const description = style({ margin: 0, overflowWrap: "break-word" });
globalStyle(`:where(${description})`, {
  color: "color-mix(in oklab, currentColor 72%, transparent)",
});
