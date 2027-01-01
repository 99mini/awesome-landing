import { AnimatePresence, m, useInView, type Transition } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./number-ticker.css";
import { useReduceMotion } from "../lib/reduced-motion";

export interface NumberTickerProps {
  /** The number shown; digits roll when it changes */
  value: number;
  /** Time for a digit to roll (s) */
  duration?: number;
  /** Delay between digits, starting from the right (s); 0 rolls them together */
  stagger?: number;
  /** Intl.NumberFormat options (grouping…) */
  format?: Intl.NumberFormatOptions;
  /** Language of the number format, such as "de" (default: the browser's) */
  locale?: string;
  /** Class of the root `<span>` */
  className?: string;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Changes a number by rolling a 0–9 column per digit.
 * - The first time, digits roll up from 0 when it scrolls into view.
 * - Digits added later grow in place at their value instead of rolling from 0, and existing digits move aside with layout.
 * Screen readers read the whole number once from hidden text; the rolling columns are aria-hidden.
 */
export function NumberTicker({
  value,
  duration = 0.6,
  stagger = 0.04,
  format,
  locale,
  className,
}: NumberTickerProps) {
  const reduce = useReduceMotion();
  const ref = useRef<HTMLSpanElement>(null);
  // 한 번 화면에 들어오면 계속 true — 그 전의 자리들은 0 에서, 그 뒤에 생긴 자리는 제 숫자에서 시작한다
  const started = useInView(ref, { once: true, amount: 0.5 });

  const text = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0, ...format }).format(value),
    [value, locale, format],
  );
  // 오른쪽(일의 자리)부터 번호를 매겨 key 로 쓴다 — 자릿수가 늘어도 기존 기둥이 제자리에 남는다
  const chars = [...text].map((char, i, all) => ({ char, place: all.length - 1 - i }));
  const ease = [0.22, 1, 0.36, 1] as const;
  // 새 자리가 커지며 들어오고, 사라지는 자리는 작아지며 나간다 (transform·opacity 만)
  const grow = reduce
    ? {}
    : {
        initial: { opacity: 0, scale: 0.4 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.4 },
      };
  const slide = reduce ? { duration: 0 } : { duration, ease };

  return (
    <span ref={ref} className={cx(css.root, className)}>
      <span className={visuallyHidden}>{text}</span>
      <span aria-hidden className={css.digits}>
        <AnimatePresence initial={false} mode="popLayout">
          {chars.map(({ char, place }) =>
            /\d/.test(char) ? (
              <m.span
                key={place}
                layout={reduce ? false : "position"}
                className={css.column}
                transition={slide}
                {...grow}
              >
                <Reel
                  digit={Number(char)}
                  // 언제 굴러갈지는 기둥의 whileInView 가 정한다 (화면에 들어올 때)
                  target={Number(char)}
                  fromZero={!started}
                  transition={reduce ? { duration: 0 } : { duration, delay: place * stagger, ease }}
                />
              </m.span>
            ) : (
              <m.span
                key={`${place}${char}`}
                layout={reduce ? false : "position"}
                className={css.symbol}
                transition={slide}
                {...grow}
              >
                {char}
              </m.span>
            ),
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}

/**
 * A 0–9 column. Remembers where it started and rolls to the target digit.
 * Rolls with whileInView, so it still starts when Motion's features (LazyMotion) arrive late.
 * Once seen, it rolls to each new target. The column is clipped, so a sliver in view counts as seen.
 */
function Reel({
  digit,
  target,
  fromZero,
  transition,
}: {
  digit: number;
  target: number;
  fromZero: boolean;
  transition: Transition;
}) {
  // 첫 굴림 전에 있던 자리는 0 에서, 나중에 생긴 자리는 제 숫자에서 시작 — 생길 때 한 번만 정한다
  const [start] = useState(() => (fromZero ? 0 : digit));
  return (
    <m.span
      className={css.reel}
      initial={{ y: `${-start * 10}%` }}
      whileInView={{ y: `${-target * 10}%` }}
      viewport={{ once: true }}
      transition={transition}
    >
      {DIGITS.map((d) => (
        <span key={d} className={css.digit}>
          {d}
        </span>
      ))}
    </m.span>
  );
}
