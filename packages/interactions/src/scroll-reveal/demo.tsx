import type { ControlValues } from "../types";
import { ScrollReveal } from "./scroll-reveal";
import * as css from "./demo.css";

export default function Demo({ offset, stagger = 0.1 }: ControlValues) {
  return (
    <div className={css.list}>
      {["Fast", "Composable", "Accessible", "Delightful"].map((label, i) => (
        <ScrollReveal key={label} offset={offset} delay={i * stagger} once={false}>
          <div className={css.item}>{label}</div>
        </ScrollReveal>
      ))}
    </div>
  );
}
