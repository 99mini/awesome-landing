import { m } from "motion/react";
import { visuallyHidden } from "../lib/visually-hidden.css";
import * as css from "./split-text.css";
import { cx } from "../lib/cx";
import { useReduceMotion } from "../lib/reduced-motion";

export interface SplitTextProps {
  /** Text that appears word by word; screen readers read it whole */
  text: string;
  /** Delay between characters (s) */
  stagger?: number;
  /** Class of the root element */
  className?: string;
}

export function SplitText({ text, stagger = 0.03, className }: SplitTextProps) {
  const reduce = useReduceMotion();
  // 줄바꿈은 단어 사이에서만 일어나도록 글자를 단어 단위로 묶는다
  const words = text.split(" ");
  let index = 0;

  return (
    <m.span
      className={cx(css.root, className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      {/* 역할 없는 span 의 aria-label 은 읽히지 않을 수 있어, 읽을 글은 숨긴 텍스트로 둔다 */}
      <span className={visuallyHidden}>{text}</span>
      <span aria-hidden>
        {words.map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className={css.word}>
              {[...word].map((char) => {
                const i = index++;
                return (
                  <m.span
                    key={i}
                    data-char
                    className={css.char}
                    variants={{
                      hidden: { opacity: 0, y: reduce ? 0 : "0.6em", filter: "blur(6px)" },
                      visible: {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: {
                          duration: 0.5,
                          delay: reduce ? 0 : i * stagger,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      },
                    }}
                  >
                    {char}
                  </m.span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
    </m.span>
  );
}
