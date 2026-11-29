import { style } from "@vanilla-extract/css";

/** Structure only; step height and the sticky offset are CSS variables */
export const root = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
  gap: "var(--story-gap, 24px)",
  alignItems: "start",
});

export const visual = style({
  position: "sticky",
  top: "var(--story-top, 0px)",
});

export const steps = style({
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const step = style({
  display: "grid",
  alignContent: "center",
  minHeight: "var(--story-step, 60vh)",
});
