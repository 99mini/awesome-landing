import { useRef } from "react";
import type { ControlValues } from "../types.ts";
import * as css from "./demo.css.ts";
import { ScrollProgress } from "./scroll-progress.tsx";

const PARAGRAPHS = [
  "The bar follows the scroll position of this box. Scroll it with a wheel, a trackpad, the keyboard or a finger.",
  "It only changes scaleX, so the browser never lays the page out again while you scroll.",
  "Give it a label and screen readers hear it as a progress bar; leave the label out and it stays decorative.",
  "Point it at one element with target, and it measures how far you are through that article instead.",
  "With reduced motion the spring is off and the bar follows the scroll exactly.",
  "That is the whole story. The bar should be full now.",
];

export default function Demo({ smooth = 1 }: ControlValues) {
  const box = useRef<HTMLElement>(null);
  return (
    <div className={css.area}>
      <div className={css.card}>
        {/* 머리글은 스크롤 상자 밖 — 막대는 아래 상자의 스크롤을 잰다 */}
        <div className={css.header}>
          <span className={css.title}>How the bar works</span>
          <ScrollProgress
            container={box}
            label="Reading progress"
            smooth={smooth === 1}
            className={css.progress}
          />
        </div>
        <section
          ref={box}
          className={css.box}
          aria-label="Reading box"
          // 스크롤되는 상자는 키보드로도 들어와 내릴 수 있어야 한다
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          {PARAGRAPHS.map((text) => (
            <p key={text} className={css.paragraph}>
              {text}
            </p>
          ))}
        </section>
      </div>
    </div>
  );
}
