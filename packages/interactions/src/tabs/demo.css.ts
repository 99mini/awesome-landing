import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  alignContent: "center",
  width: "100%",
  minHeight: 260,
});

export const tabs = style({
  gap: 16,
  width: "min(100%, 460px)",
  marginInline: "auto",
});

export const list = style({
  gap: 4,
  padding: 4,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
});

export const tab = style({
  padding: "8px 16px",
  borderRadius: 12,
  color: vars.color.muted,
  fontWeight: 600,
  selectors: {
    '&[aria-selected="true"]': { color: vars.color.signalInk },
    "&:hover:not(:disabled)": { color: vars.color.text },
    // 꺼진 탭: 글자색·취소선·커서 세 가지로
    "&:disabled": {
      color: vars.color.muted,
      textDecoration: "line-through",
      cursor: "not-allowed",
    },
    '&[aria-selected="true"]:hover': { color: vars.color.signalInk },
  },
});

// 고른 탭 뒤에 깔리는 알약 — 표시줄을 알약 모양으로
export const indicator = style({
  inset: 0,
  height: "auto",
  borderRadius: 12,
  background: vars.color.signal,
});

export const panel = style({
  padding: "4px 8px",
  color: vars.color.text,
  lineHeight: 1.6,
});
