import { vars } from "@awesome/theme";
import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  placeItems: "center",
  alignContent: "center",
  gap: 16,
  width: "100%",
  minHeight: 200,
});

export const control = style({
  border: 0,
  background: vars.color.surface,
});

export const option = style({
  color: vars.color.muted,
  fontWeight: 600,
  selectors: {
    "&[data-checked]": { color: vars.color.signalInk },
    "&:hover:not([data-checked]):not([data-disabled])": { color: vars.color.text },
    "&[data-disabled]": { color: vars.color.muted },
  },
});

export const thumb = style({ background: vars.color.signal });

export const status = style({ margin: 0, color: vars.color.muted, fontSize: "0.9rem" });
