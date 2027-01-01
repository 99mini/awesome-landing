import { m, useMotionValueEvent, useScroll, useSpring, type MotionValue } from "motion/react";
import { useState, type RefObject } from "react";
import { cx } from "../lib/cx";
import * as css from "./scroll-progress.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface ScrollProgressProps {
  /** The scrolling box, when it scrolls inside a box rather than the page */
  container?: RefObject<HTMLElement | null>;
  /** Measure progress through this element (e.g. an article) instead of the whole scroll */
  target?: RefObject<HTMLElement | null>;
  /**
   * Accessible name. With it, the bar is a progressbar that screen readers can read;
   * without it, the bar is decorative and hidden from them.
   */
  label?: string;
  /** Ease the bar with a spring instead of following the scroll exactly (off with reduced motion) */
  smooth?: boolean;
  /** Class of the bar's track */
  className?: string;
}

/** A bar that fills as you scroll. Moves with transform (scaleX) only; place it with className (e.g. sticky top) */
export function ScrollProgress({
  container,
  target,
  label,
  smooth = true,
  className,
}: ScrollProgressProps) {
  const reduce = useReduceMotion();
  const { scrollYProgress } = useScroll({
    container,
    target,
    // 글을 기준으로 잴 때: 글의 위가 화면 위에 닿을 때 0, 글의 끝이 화면 끝에 닿을 때 1
    offset: target ? ["start start", "end end"] : undefined,
  });
  const eased = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  const scaleX: MotionValue<number> = smooth && !reduce ? eased : scrollYProgress;

  return (
    <div className={cx(css.track, className)} aria-hidden={label ? undefined : true}>
      {label && <ProgressValue progress={scrollYProgress} label={label} />}
      <m.div className={css.bar} style={{ scaleX }} />
    </div>
  );
}

/** The value screen readers read, updated only when the whole percent changes */
function ProgressValue({ progress, label }: { progress: MotionValue<number>; label: string }) {
  const [percent, setPercent] = useState(() => Math.round(progress.get() * 100));
  useMotionValueEvent(progress, "change", (p) => {
    const next = Math.round(p * 100);
    setPercent((prev) => (prev === next ? prev : next));
  });
  return (
    <progress aria-label={label} max={100} value={percent} className={css.value}>
      {percent}%
    </progress>
  );
}
