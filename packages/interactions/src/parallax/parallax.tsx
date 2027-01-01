import { m, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode, type RefObject } from "react";
import { useReduceMotion } from "../lib/reduced-motion";

export interface ParallaxProps {
  /** Content that moves slower or faster than the page */
  children: ReactNode;
  /** Movement relative to scrolling: 0 stays put, 1 moves by distance, negative moves the other way */
  speed?: number;
  /** Largest offset while it crosses the viewport (px) */
  distance?: number;
  /** The scrolling box, when it scrolls inside a box rather than the page (must not be position: static) */
  container?: RefObject<HTMLElement | null>;
  /** Class of the moving element */
  className?: string;
}

/**
 * A layer that moves at a different speed while scrolling. Maps progress from entering to leaving the viewport
 * (0 → 1) to a move from +distance·speed to -distance·speed. Uses transform only.
 */
export function Parallax({
  children,
  speed = 0.5,
  distance = 120,
  container,
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    container,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance * speed, -distance * speed]);

  return (
    <m.div ref={ref} className={className} style={{ y: reduce ? 0 : y }}>
      {children}
    </m.div>
  );
}
