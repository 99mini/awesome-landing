import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({
  display: "grid",
  gap: 2,
});

export const group = style({ display: "grid", gap: 2 });
export const groupLabel = style({ fontSize: "0.85em", fontWeight: 600 });

export const option = style({
  cursor: "pointer",
  textAlign: "left",
  selectors: {
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
    "&[aria-selected=true]": { fontWeight: 600 },
    "&:disabled": { cursor: "not-allowed", opacity: 0.5 },
  },
});

globalStyle(`:where(${option})`, {
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
});
