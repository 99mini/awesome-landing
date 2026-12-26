import { globalStyle, style } from "@vanilla-extract/css";

/** Structural styles only; defaults in :where() so your classes win */
export const panel = style({ minWidth: 180 });

export const list = style({ display: "grid", gap: 4, margin: 0, padding: 0, listStyle: "none" });

export const option = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  cursor: "pointer",
  selectors: { "&:has(:disabled)": { cursor: "default" } },
});

globalStyle(`:where(${option})`, { padding: "4px 0" });

export const checkbox = style({
  margin: 0,
  cursor: "inherit",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 } },
});
