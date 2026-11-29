import {
  animate,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useMemo, useRef } from "react";

export interface CountUpProps {
  to: number;
  from?: number;
  /** Animation duration (s) */
  duration?: number;
  /** Intl.NumberFormat options (decimals, currency…) */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  className?: string;
}

/** Counts up to the target when it scrolls into view */
export function CountUp({ to, from = 0, duration = 1.6, format, locale, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const value = useMotionValue(from);
  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...format }),
    [locale, format],
  );
  const text = useTransform(value, (v) => formatter.format(v));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      value.set(to);
      return;
    }
    const controls = animate(value, to, { duration, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [inView, reduce, value, to, duration]);

  return (
    <m.span ref={ref} className={className}>
      {text}
    </m.span>
  );
}
