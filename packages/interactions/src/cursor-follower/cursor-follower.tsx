import { assignInlineVars } from "@vanilla-extract/dynamic";
import { m, useMotionValue, useSpring } from "motion/react";
import { useState, type PointerEvent, type ReactNode } from "react";
import * as css from "./cursor-follower.css";
import { cx } from "../lib/cx";
import { useReduceMotion } from "../lib/reduced-motion";

export interface CursorFollowerProps {
  /** Content of the area the dot follows the pointer over */
  children?: ReactNode;
  /** Diameter of the following dot (px) */
  size?: number;
  /** Spring stiffness; higher sticks to the cursor faster */
  stiffness?: number;
  /** Class of the area */
  className?: string;
  /** Style of the dot (color, blend mode…) */
  dotClassName?: string;
}

/** A dot that follows the cursor with a spring inside its area */
export function CursorFollower({
  children,
  size = 32,
  stiffness = 300,
  className,
  dotClassName,
}: CursorFollowerProps) {
  const reduce = useReduceMotion();
  const [visible, setVisible] = useState(false);
  const spring = { stiffness, damping: 28, mass: 0.6 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    if (reduce || !visible) {
      // 처음 들어올 때는 바로 그 자리에서 시작
      x.jump(nx);
      y.jump(ny);
    } else {
      x.set(nx);
      y.set(ny);
    }
    setVisible(true);
  }

  return (
    <div
      className={cx(css.area, className)}
      style={assignInlineVars({ [css.sizeVar]: `${size}px` })}
      onPointerMove={handleMove}
      onPointerLeave={() => setVisible(false)}
    >
      {children}
      <m.div
        aria-hidden
        className={cx(css.dot, dotClassName)}
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.4 }}
        transition={{ duration: 0.2 }}
      />
    </div>
  );
}
