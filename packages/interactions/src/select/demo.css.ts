import { style } from "@vanilla-extract/css";

export const area = style({
  display: "grid",
  gap: 16,
  minWidth: 240,
});

export const option = style({
  minWidth: 180,
  padding: "8px 10px",
  borderRadius: 8,
});

export const status = style({
  margin: 0,
  fontSize: 14,
  opacity: 0.7,
});
