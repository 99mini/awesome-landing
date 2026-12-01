import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  placeItems: "center",
  width: "100%",
  minHeight: 300,
});

// 머리글 + 스크롤 상자를 한 장의 카드로
export const card = style({
  display: "grid",
  width: "min(100%, 420px)",
  overflow: "hidden",
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.text,
});

export const header = style({
  display: "grid",
  gap: 8,
  paddingTop: 12,
});

export const title = style({ paddingInline: 20, fontWeight: 700 });

export const progress = style({
  height: 4,
  color: vars.color.signal,
  background: vars.color.border,
});

export const box = style({
  height: 216,
  overflowY: "auto",
  selectors: {
    "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: -2 },
  },
});

export const paragraph = style({
  margin: 0,
  padding: "16px 20px",
  lineHeight: 1.6,
});
