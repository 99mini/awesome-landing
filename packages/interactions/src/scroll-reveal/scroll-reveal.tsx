import { m } from "motion/react";
import type { ReactNode } from "react";
import { useReduceMotion } from "../lib/reduced-motion";

export interface ScrollRevealProps {
  /** Content that appears when scrolled into view */
  children: ReactNode;
  /** Distance it travels while appearing (px) */
  offset?: number;
  /** Wait before it appears (s, 0) */
  delay?: number;
  /** Appears only the first time (true); false hides it again when it leaves */
  once?: boolean;
}

export function ScrollReveal({ children, offset = 40, delay = 0, once = true }: ScrollRevealProps) {
  const reduce = useReduceMotion();

  return (
    <m.div
      initial={{ opacity: 0, y: reduce ? 0 : offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.3 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
