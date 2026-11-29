import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  position: "relative",
  // 시트(z-index 20)가 데모 밖의 모달보다 위에 그려지지 않게
  isolation: "isolate",
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  gap: 12,
  width: "100%",
  minHeight: 340,
  overflow: "hidden",
  borderRadius: vars.radius.md,
});

export const open = style({
  padding: "12px 20px",
  border: 0,
  borderRadius: vars.radius.pill,
  background: vars.color.signal,
  color: vars.color.signalInk,
  fontWeight: 700,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: 3 } },
});

export const hint = style({ margin: 0, color: vars.color.muted, fontSize: "0.9rem" });

export const backdrop = style({ background: vars.color.overlay });

export const sheet = style({
  background: vars.color.surfaceRaised,
  color: vars.color.text,
  borderRadius: `${vars.radius.lg} ${vars.radius.lg} 0 0`,
});

export const close = style({
  border: `1px solid ${vars.color.border}`,
  color: vars.color.text,
});

export const title = style({ margin: "0 20px 8px", fontSize: "1.05rem" });

export const list = style({ margin: 0, padding: "0 20px 20px", listStyle: "none" });

export const stop = style({
  display: "flex",
  gap: 16,
  padding: "12px 0",
  borderTop: `1px solid ${vars.color.border}`,
});

export const time = style({ color: vars.color.muted, fontVariantNumeric: "tabular-nums" });
