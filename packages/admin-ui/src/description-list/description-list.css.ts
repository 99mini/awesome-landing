import { createVar, globalStyle, style } from "@vanilla-extract/css";

export const columns = createVar();

export const root = style({
  display: "grid",
  gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
  gap: "16px 24px",
  margin: 0,
  vars: { [columns]: "1" },
});

export const item = style({ display: "grid", gap: 2, minWidth: 0 });

export const term = style({ overflowWrap: "break-word" });
globalStyle(`:where(${term})`, {
  color: "color-mix(in oklab, CanvasText 72%, Canvas)",
  fontSize: "0.875em",
});

export const details = style({ margin: 0, overflowWrap: "anywhere" });
