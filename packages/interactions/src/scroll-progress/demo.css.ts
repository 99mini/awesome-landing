import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  placeItems: "center",
  width: "100%",
  minHeight: 300,
});

export const box = style({
  width: "min(100%, 420px)",
  height: 260,
  overflowY: "auto",
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.text,
  selectors: { "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: 2 } },
});

// 위에 붙어 있는 머리글 — 글이 그 밑으로 지나간다
export const header = style({
  position: "sticky",
  top: 0,
  zIndex: 1,
  display: "grid",
  gap: 8,
  paddingTop: 12,
  background: vars.color.surface,
});

export const title = style({ paddingInline: 20, fontWeight: 700 });

export const progress = style({
  height: 4,
  color: vars.color.signal,
  background: vars.color.border,
});

export const paragraph = style({
  margin: 0,
  padding: "16px 20px",
  lineHeight: 1.6,
});
