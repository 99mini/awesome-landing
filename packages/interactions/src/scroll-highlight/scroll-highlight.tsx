import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type RefObject } from "react";
import { cx } from "../lib/cx";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./scroll-highlight.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface ScrollHighlightProps {
  /** Text whose words light up as it scrolls through */
  text: string;
  /**
   * Opacity of words not yet reached. Dim words still need to be readable, so 0.5 or more is recommended
   * (that passes WCAG 3:1 for large text on a dark background).
   */
  dim?: number;
  /** The scrolling box, when it scrolls inside a box rather than the page (must not be position: static) */
  container?: RefObject<HTMLElement | null>;
  /** Class of the `<p>` */
  className?: string;
}

/** Words light up one by one while the paragraph scrolls past */
export function ScrollHighlight({ text, dim = 0.5, container, className }: ScrollHighlightProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReduceMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: ["start 0.85", "end 0.45"],
  });
  const words = text.split(" ");

  return (
    <p ref={ref} className={cx(css.root, className)}>
      <span className={visuallyHidden}>{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Word
            key={i}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
            dim={reduce ? 1 : dim}
          >
            {word}
          </Word>
        ))}
      </span>
    </p>
  );
}

function Word({
  progress,
  range,
  dim,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  dim: number;
  children: string;
}) {
  const opacity = useTransform(progress, range, [dim, 1]);
  return (
    <>
      <m.span data-word style={{ opacity }}>
        {children}
      </m.span>{" "}
    </>
  );
}
