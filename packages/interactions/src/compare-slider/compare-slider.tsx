import { m, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./compare-slider.css";
import { useReduceMotion } from "../lib/reduced-motion";

// 손잡이는 덮개와 함께 transform 으로 움직이는 그림이라 <input type="range"> 대신 role="slider".
// 값·키보드는 slider 패턴(aria-valuenow, 화살표·Home·End)을 그대로 따른다
/* oxlint-disable jsx-a11y/prefer-tag-over-role */

export interface CompareSliderProps {
  /** Shown on the left (before the divider) */
  before: ReactNode;
  /** Shown on the right (after the divider) */
  after: ReactNode;
  /** Accessible name of the handle */
  label?: string;
  /** Divider position 0 to 100 (%) (controlled) */
  value?: number;
  /** Starting position when `value` is not given (uncontrolled, 50) */
  defaultValue?: number;
  /** Called with the new position while dragging and on each key press */
  onValueChange?: (value: number) => void;
  /** @deprecated Use `defaultValue`, like the other components. Removed in 1.0 */
  initial?: number;
  /** How far one arrow key press moves (%) */
  step?: number;
  /** Class of the root element */
  className?: string;
  /** Class of the divider handle */
  handleClassName?: string;
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/**
 * Compares two views stacked on each other by moving a divider.
 * The front view is cut with clip-path and the line moves with transform, so layout is never recalculated.
 * Besides dragging, the handle moves with the arrow keys, Home and End.
 */
export function CompareSlider({
  before,
  after,
  label = "Divider position",
  value: controlled,
  defaultValue,
  onValueChange,
  initial,
  step = 5,
  className,
  handleClassName,
}: CompareSliderProps) {
  const reduce = useReduceMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(() => clamp(defaultValue ?? initial ?? 50));
  const position = controlled === undefined ? inner : clamp(controlled);
  const target = useMotionValue(position);
  // 키보드로 한 칸씩 옮길 때 부드럽게. 드래그는 손가락을 바로 따라가도록 jump 한다
  const smooth = useSpring(target, { stiffness: 700, damping: 60 });
  const value = reduce ? target : smooth;
  const clipPath = useTransform(value, (p) => `inset(0 ${100 - p}% 0 0)`);
  // 덮개 전체를 자기 폭의 p% 만큼 옮긴다 — 선은 덮개의 왼쪽 끝에 있다
  const x = useTransform(value, (p) => `${p}%`);

  // 바깥에서 정한 위치로 — 끌거나 키로 옮긴 값이 돌아온 경우는 이미 그 자리다
  useEffect(() => {
    if (controlled !== undefined) target.set(clamp(controlled));
  }, [controlled, target]);

  function move(next: number, jump: boolean) {
    const p = clamp(next);
    if (controlled === undefined) setInner(p);
    onValueChange?.(p);
    target.set(p);
    if (jump) smooth.jump(p);
  }
  function fromPointer(clientX: number) {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    move(((clientX - box.left) / box.width) * 100, true);
  }

  function onKeyDown(e: KeyboardEvent) {
    const keys: Record<string, number> = {
      ArrowLeft: position - step,
      ArrowDown: position - step,
      ArrowRight: position + step,
      ArrowUp: position + step,
      PageDown: position - 25,
      PageUp: position + 25,
      Home: 0,
      End: 100,
    };
    const next = keys[e.key];
    if (next === undefined) return;
    e.preventDefault();
    move(next, false);
  }

  return (
    <div
      ref={rootRef}
      className={cx(css.root, className)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e.clientX);
      }}
    >
      <div className={css.layer}>{after}</div>
      <m.div className={css.layer} style={{ clipPath }}>
        {before}
      </m.div>
      <m.div className={css.track} style={{ x }}>
        <span className={css.line} />
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${Math.round(position)}%`}
          aria-orientation="horizontal"
          className={cx(css.handle, handleClassName)}
          onKeyDown={onKeyDown}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
            <path
              d="M6 4L2 8l4 4M10 4l4 4-4 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            />
          </svg>
        </div>
      </m.div>
    </div>
  );
}
