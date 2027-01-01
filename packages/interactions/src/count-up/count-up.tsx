import { animate, useInView, useMotionValue } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { useReduceMotion } from "../lib/reduced-motion";

export interface CountUpProps {
  /** Number it counts up to */
  to: number;
  /** Number it starts from (0) */
  from?: number;
  /** Animation duration (s) */
  duration?: number;
  /** Intl.NumberFormat options (decimals, currency…) */
  format?: Intl.NumberFormatOptions;
  /** Language of the number format, such as "de" (default: the browser's) */
  locale?: string;
  /** Class of the `<span>` */
  className?: string;
}

/** Counts up to the target when it scrolls into view */
export function CountUp({ to, from = 0, duration = 1.6, format, locale, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReduceMotion();
  const value = useMotionValue(from);
  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...format }),
    [locale, format],
  );

  // 숫자를 글자 노드에 직접 쓴다. m.span 에 motion value 를 자식으로 넘기면 motion 은 바뀔 때만 구독하고
  // 구독을 시작할 때 현재 값으로 맞추지 않는다 — LazyMotion 기능 묶음이 늦게 오면 그 전에 끝난 값(줄인 동작이면 즉시)을
  // 놓쳐 처음 숫자에 머문다. 구독할 때 현재 값부터 쓴다
  useEffect(() => {
    const write = (v: number) => {
      const node = ref.current?.firstChild;
      if (node instanceof Text) node.data = formatter.format(v);
    };
    write(value.get());
    return value.on("change", write);
  }, [value, formatter]);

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
    <span ref={ref} className={className}>
      {/* 다시 그려질 때도 지금 값 (처음엔 from) */}
      {formatter.format(value.get())}
    </span>
  );
}
