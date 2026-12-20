import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({ display: "grid", gap: 8 });
export const input = style({
  width: "100%",
  boxSizing: "border-box",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});
export const content = style({ display: "grid", gap: 2 });
export const option = style({
  cursor: "pointer",
  textAlign: "left",
  selectors: {
    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
    "&[aria-selected=true]": { fontWeight: 600 },
    "&:disabled": { cursor: "not-allowed", opacity: 0.5 },
  },
});
export const values = style({ display: "flex", flexWrap: "wrap", gap: 6 });
export const value = style({ cursor: "pointer" });
export const srOnly = style({
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
});

globalStyle(`:where(${input})`, { font: "inherit", color: "inherit" });
globalStyle(`:where(${option}, ${value})`, {
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
});
