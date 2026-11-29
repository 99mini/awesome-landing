import { vars } from "@awesome/theme";
import { createVar, style, styleVariants } from "@vanilla-extract/css";

export const slideVar = createVar();

export const area = style({
  display: "grid",
  alignContent: "center",
  width: "100%",
  minHeight: 280,
  color: vars.color.text,
});

export const carousel = style({
  width: "min(100%, 520px)",
  marginInline: "auto",
});

export const track = style({
  vars: { "--carousel-slide": slideVar, "--carousel-gap": "12px" },
});

export const slide = style({ display: "grid" });

const cardBase = {
  display: "grid",
  alignContent: "end",
  gap: 8,
  minHeight: 170,
  padding: 20,
  borderRadius: vars.radius.md,
  color: vars.color.text,
};

export const card = styleVariants({
  a: { ...cardBase, background: vars.color.toneA },
  b: { ...cardBase, background: vars.color.toneB },
  c: { ...cardBase, background: vars.color.toneC },
});

export const title = style({ margin: 0, fontSize: "1.15rem" });
export const body = style({ margin: 0, lineHeight: 1.5 });

export const control = style({
  border: `1px solid ${vars.color.border}`,
  background: vars.color.surface,
  color: vars.color.text,
});

export const progress = style({ background: vars.color.signal });
