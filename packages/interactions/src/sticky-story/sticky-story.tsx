import { useInView } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cx } from "../lib/cx";
import * as css from "./sticky-story.css";

export interface StickyStoryProps {
  /** Steps read in order */
  steps: readonly ReactNode[];
  /** Renders the sticky area for the step at the middle of the screen */
  renderVisual: (active: number) => ReactNode;
  /** The scrolling box, when it scrolls inside a box rather than the page (defaults to the viewport) */
  container?: RefObject<HTMLElement | null>;
  /** Class of the root element */
  className?: string;
}

/**
 * Scroll storytelling: one side stays sticky and changes whenever a step on the other side
 * crosses the middle of the screen. Set step height with `--story-step` and the sticky offset with `--story-top`.
 */
export function StickyStory({ steps, renderVisual, container, className }: StickyStoryProps) {
  const [active, setActive] = useState(0);

  return (
    <div className={cx(css.root, className)}>
      <div className={css.visual}>{renderVisual(active)}</div>
      <ol className={css.steps}>
        {steps.map((step, i) => (
          <Step key={i} index={i} root={container} active={i === active} onActive={setActive}>
            {step}
          </Step>
        ))}
      </ol>
    </div>
  );
}

function Step({
  index,
  root,
  active,
  onActive,
  children,
}: {
  index: number;
  root?: RefObject<HTMLElement | null>;
  active: boolean;
  onActive: (index: number) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  // 스크롤 영역의 가운데 가는 띠에 걸리면 이 단계가 지금 단계
  const inView = useInView(ref, { root, margin: "-45% 0px -45% 0px" });

  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <li ref={ref} className={css.step} aria-current={active ? "step" : undefined}>
      {children}
    </li>
  );
}
