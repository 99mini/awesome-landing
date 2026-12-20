import { globalStyle, style } from "@vanilla-extract/css";

export const root = style({ display: "grid", gap: 12 });
export const fields = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 8,
  "@media": { "(max-width: 480px)": { gridTemplateColumns: "1fr" } },
});
export const field = style({ display: "grid", gap: 6, fontSize: 14 });
export const presets = style({ display: "flex", flexWrap: "wrap", gap: 6 });

globalStyle(`:where(${field}) input`, {
  minWidth: 0,
  padding: "8px 10px",
  border: "1px solid color-mix(in oklab, currentColor 22%, transparent)",
  borderRadius: 8,
  background: "Canvas",
  color: "CanvasText",
  font: "inherit",
});

globalStyle(`:where(${presets}) button`, {
  border: "1px solid color-mix(in oklab, currentColor 18%, transparent)",
  borderRadius: 999,
  padding: "6px 10px",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
});
