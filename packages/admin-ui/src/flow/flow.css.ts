import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Structural styles only. Style nodes with nodeClassName and [data-status]; edges carry the status of
 * the node they leave ([data-status]) and [data-back] for loops. Defaults sit in :where() so your classes win.
 */
const line = "color-mix(in oklab, CanvasText 45%, transparent)";

export const scroller = style({
  overflow: "auto",
  minWidth: 0,
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: -2 } },
});

export const canvas = style({ position: "relative" });

export const svg = style({ position: "absolute", inset: 0, overflow: "visible", color: line });

export const edge = style({
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinejoin: "round",
});

// 아직 지나지 않은 길은 점선 — 색만이 아니라 모양으로도
globalStyle(`:where(${edge}:not([data-status="done"], [data-status="active"]))`, {
  strokeDasharray: "4 4",
});

export const edgeLabel = style({
  fill: "CanvasText",
  fontSize: 12,
  // 선 위의 글자가 읽히게 바탕색 테두리
  paintOrder: "stroke",
  stroke: "Canvas",
  strokeWidth: 4,
  strokeLinejoin: "round",
});

export const list = style({
  position: "absolute",
  inset: 0,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const item = style({ position: "absolute", display: "flex" });

export const node = style({
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: 2,
  width: "100%",
  minWidth: 0,
  textAlign: "start",
  overflow: "hidden",
});

globalStyle(`:where(${node})`, {
  padding: "6px 10px",
  font: "inherit",
  color: "CanvasText",
  background: "Canvas",
  border: "1px solid color-mix(in oklab, CanvasText 30%, transparent)",
  borderRadius: 8,
});

// 진행 중은 굵은 테두리, 막힘은 점선 테두리 — 상태 글자와 함께
globalStyle(`:where(${node}[data-status="active"])`, { borderWidth: 2, borderColor: "CanvasText" });
globalStyle(`:where(${node}[data-status="blocked"])`, { borderStyle: "dashed", borderWidth: 2 });

export const nodeButton = style({
  cursor: "pointer",
  selectors: {
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
  },
});

globalStyle(`:where(${nodeButton}[aria-pressed="true"])`, {
  boxShadow: "0 0 0 2px Canvas, 0 0 0 4px CanvasText",
});

const ellipsis = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

export const nodeLabel = style({ ...ellipsis, fontWeight: 600 });

export const nodeDescription = style({ ...ellipsis });

export const nodeStatus = style({ ...ellipsis });

globalStyle(`:where(${nodeDescription}, ${nodeStatus})`, { fontSize: "0.8125em" });
