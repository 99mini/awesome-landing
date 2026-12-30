import { globalStyle, style } from "@vanilla-extract/css";

const line = "color-mix(in oklab, CanvasText 14%, transparent)";

export const root = style({ display: "grid", gap: 16, minWidth: 0 });

export const group = style({ display: "grid", gap: 8 });

export const heading = style({ margin: 0 });
globalStyle(`:where(${heading})`, { fontSize: "0.875em", fontWeight: 600 });

export const list = style({ display: "grid", margin: 0, padding: 0, listStyle: "none" });

// 줄마다 왼쪽에 점, 점끼리 세로선으로 잇는다
export const item = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "12px minmax(0, 1fr) auto",
  columnGap: 12,
  alignItems: "baseline",
  paddingBlock: 6,
  vars: { "--status": "var(--status-neutral, CanvasText)" },
  selectors: {
    '&[data-tone="info"]': { vars: { "--status": "var(--status-info, CanvasText)" } },
    '&[data-tone="success"]': { vars: { "--status": "var(--status-success, #0ca30c)" } },
    '&[data-tone="warning"]': { vars: { "--status": "var(--status-warning, #fab219)" } },
    '&[data-tone="danger"]': { vars: { "--status": "var(--status-danger, #d03b3b)" } },
  },
});
globalStyle(`${item}:not(:last-child)::before`, {
  content: '""',
  position: "absolute",
  insetInlineStart: 5.5,
  insetBlock: "calc(6px + 0.75em) calc(-6px - 0.25em)",
  borderInlineStart: `1px solid ${line}`,
});

export const dot = style({
  width: 8,
  height: 8,
  marginInlineStart: 2,
  borderRadius: "50%",
  background: "var(--status)",
  alignSelf: "center",
});

export const text = style({ minWidth: 0, overflowWrap: "anywhere" });

export const actor = style({ fontWeight: 600 });

export const details = style({ gridColumn: "2 / -1", margin: 0 });
globalStyle(`:where(${details})`, {
  color: "color-mix(in oklab, CanvasText 72%, Canvas)",
  fontSize: "0.875em",
});

export const time = style({ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" });
globalStyle(`:where(${time})`, {
  color: "color-mix(in oklab, CanvasText 72%, Canvas)",
  fontSize: "0.875em",
});

export const more = style({ justifySelf: "start", cursor: "pointer" });
globalStyle(`:where(${more})`, {
  padding: "4px 12px",
  border: `1px solid color-mix(in oklab, CanvasText 24%, transparent)`,
  borderRadius: 6,
  background: "none",
  color: "inherit",
  font: "inherit",
});

export const empty = style({ margin: 0 });
