import { globalStyle, style } from "@vanilla-extract/css";

/**
 * Status colors, separate from the chart palette and the same in both themes (dataviz status steps).
 * Override `--status-success` · `--status-warning` · `--status-danger` · `--status-info` on `:root` or any ancestor.
 */
// dataviz 상태 팔레트 (테마로 바뀌지 않는 고정값). 색만으로 상태를 전하지 않는다 — 아이콘 모양과 글자가 함께 간다.
// info 는 차트 1번(파랑)과 겹치지 않게 색 없이(글자색) 두고 아이콘으로 구분한다
globalStyle(":where(:root)", {
  vars: {
    "--status-success": "#0ca30c",
    "--status-warning": "#fab219",
    "--status-danger": "#d03b3b",
    "--status-info": "CanvasText",
    "--status-neutral": "CanvasText",
  },
});

export const root = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  maxWidth: "100%",
  verticalAlign: "middle",
  whiteSpace: "nowrap",
  vars: { "--status": "var(--status-neutral)" },
  selectors: {
    '&[data-tone="info"]': { vars: { "--status": "var(--status-info)" } },
    '&[data-tone="success"]': { vars: { "--status": "var(--status-success)" } },
    '&[data-tone="warning"]': { vars: { "--status": "var(--status-warning)" } },
    '&[data-tone="danger"]': { vars: { "--status": "var(--status-danger)" } },
  },
});

// 글자는 글자색 그대로, 면은 상태 색을 옅게, 테두리는 조금 진하게
globalStyle(`:where(${root})`, {
  padding: "2px 8px",
  borderRadius: 999,
  border: "1px solid color-mix(in oklab, var(--status) 45%, transparent)",
  background: "color-mix(in oklab, var(--status) 14%, Canvas)",
  color: "CanvasText",
  fontSize: "0.875em",
  lineHeight: 1.4,
});

export const icon = style({ flex: "none", width: "1em", height: "1em", color: "var(--status)" });

export const label = style({ overflow: "hidden", textOverflow: "ellipsis" });
