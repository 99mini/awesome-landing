import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  gap: 14,
  width: "100%",
  minHeight: 260,
});

export const button = style({
  padding: "10px 18px",
  border: 0,
  borderRadius: vars.radius.pill,
  background: vars.color.signal,
  color: vars.color.signalInk,
  fontWeight: 700,
  selectors: { "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: 3 } },
});

export const panel = style({
  width: 220,
  padding: 14,
  borderRadius: vars.radius.md,
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  boxShadow: "none",
});

export const fieldset = style({
  display: "grid",
  gap: 8,
  margin: 0,
  padding: 0,
  border: 0,
});

export const legend = style({
  marginBottom: 6,
  padding: 0,
  fontWeight: 700,
});

export const option = style({
  display: "flex",
  alignItems: "center",
  gap: 10,
  minHeight: 32,
  cursor: "pointer",
});

export const status = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: "0.9rem",
});
