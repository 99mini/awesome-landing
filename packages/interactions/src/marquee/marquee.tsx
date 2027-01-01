import { assignInlineVars } from "@vanilla-extract/dynamic";
import { useState, type ReactNode } from "react";
import * as css from "./marquee.css";
import { cx } from "../lib/cx";
import { useReduceMotion } from "../lib/reduced-motion";

export interface MarqueeLabels {
  /** Accessible name of the button while it moves */
  pause: string;
  /** Accessible name of the button while it is paused */
  play: string;
}

const LABELS: MarqueeLabels = { pause: "Pause scrolling", play: "Resume scrolling" };

export interface MarqueeProps {
  /** Content of the band; it is repeated once to scroll without a seam */
  children: ReactNode;
  /** Time for one full loop (s); smaller is faster */
  duration?: number;
  /** Gap between items (CSS length) */
  gap?: string;
  /** Which way it scrolls ("left") */
  direction?: "left" | "right";
  /** Pause while the pointer is over it or focus is inside it */
  pauseOnHover?: boolean;
  /**
   * Show a pause / resume button. Content that moves for more than five seconds needs a way to stop it
   * (WCAG 2.2.2); turn this on unless the page offers another way.
   */
  control?: boolean;
  /** Paused state (controlled), e.g. driven by your own button */
  paused?: boolean;
  /** Starting state when `paused` is not given (uncontrolled, default playing) */
  defaultPaused?: boolean;
  /** Called when the control button pauses or resumes the band */
  onPausedChange?: (paused: boolean) => void;
  /** Text the component writes itself. Pass them to translate */
  labels?: Partial<MarqueeLabels>;
  /** The moving band */
  className?: string;
  /** The pause / resume button */
  controlClassName?: string;
}

/** A band that repeats its content twice to scroll without a seam */
export function Marquee({
  children,
  duration = 20,
  gap = "2rem",
  direction = "left",
  pauseOnHover = true,
  control = false,
  paused,
  defaultPaused = false,
  onPausedChange,
  labels,
  className,
  controlClassName,
}: MarqueeProps) {
  const text = { ...LABELS, ...labels };
  const [inner, setInner] = useState(defaultPaused);
  const stopped = paused ?? inner;
  const reduce = useReduceMotion();

  function toggle() {
    if (paused === undefined) setInner(!stopped);
    onPausedChange?.(!stopped);
  }

  const trackClass = cx(
    css.track,
    direction === "right" && css.reverse,
    pauseOnHover && css.pausable,
    stopped && css.paused,
    reduce && css.still,
  );

  const band = (
    <div
      className={cx(css.viewport, className)}
      style={assignInlineVars({ [css.durationVar]: `${duration}s`, [css.gapVar]: gap })}
    >
      <div className={trackClass}>
        <div className={css.group}>{children}</div>
        {/* 이음새를 없애려고 한 벌 더 그린 복제본 — 읽히지도, Tab 으로 들어가지도 않게 (inert).
            React 18 과 19 가 inert prop 을 다르게 다뤄 속성을 직접 단다 */}
        <div className={css.group} aria-hidden ref={(el) => el?.setAttribute("inert", "")}>
          {children}
        </div>
      </div>
    </div>
  );

  // 동작 줄이기에서는 처음부터 멈춰 있으므로 버튼도 필요 없다
  if (!control || reduce) return band;
  return (
    <div className={css.root}>
      {band}
      <button
        type="button"
        className={cx(css.control, controlClassName)}
        aria-label={stopped ? text.play : text.pause}
        onClick={toggle}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          {stopped ? (
            <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
          ) : (
            <path
              d="M5 3.5v9M11 3.5v9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </button>
    </div>
  );
}
