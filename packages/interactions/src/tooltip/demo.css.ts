import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  gap: 16,
  width: "100%",
  minHeight: 240,
});

export const toolbar = style({
  display: "flex",
  gap: 6,
  padding: 6,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
});

export const button = style({
  display: "grid",
  placeItems: "center",
  width: 44,
  height: 44,
  padding: 0,
  border: 0,
  borderRadius: 12,
  background: "transparent",
  color: vars.color.text,
  cursor: "pointer",
  selectors: {
    "&:hover": { background: vars.color.surfaceRaised },
    "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: 2 },
  },
});

export const tip = style({
  background: vars.color.inverse,
  color: vars.color.inverseInk,
});

export const hint = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: "0.9rem",
});
