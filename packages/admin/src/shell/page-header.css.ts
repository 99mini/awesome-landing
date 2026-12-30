import { style } from "@vanilla-extract/css";

/** Structural styles only; give it a look with className and titleClassName */
export const root = style({ display: "grid", gap: 8, minWidth: 0 });

export const row = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: 12,
});

export const text = style({ display: "grid", gap: 4, flex: "1 1 320px", minWidth: 0 });

export const title = style({ margin: 0, overflowWrap: "break-word", minWidth: 0 });

export const description = style({ margin: 0 });

export const actions = style({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 });
