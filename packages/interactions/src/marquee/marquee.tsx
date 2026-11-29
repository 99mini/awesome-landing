import { assignInlineVars } from "@vanilla-extract/dynamic";
import type { ReactNode } from "react";
import * as css from "./marquee.css.ts";
import { cx } from "../lib/cx.ts";

export interface MarqueeProps {
  children: ReactNode;
  /** Time for one full loop (s); smaller is faster */
  duration?: number;
  /** Gap between items (CSS length) */
  gap?: string;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  className?: string;
}

/** A band that repeats its content twice to scroll without a seam */
export function Marquee({
  children,
  duration = 20,
  gap = "2rem",
  direction = "left",
  pauseOnHover = true,
  className,
}: MarqueeProps) {
  const trackClass = cx(
    css.track,
    direction === "right" && css.reverse,
    pauseOnHover && css.pausable,
  );

  return (
    <div
      className={cx(css.viewport, className)}
      style={assignInlineVars({ [css.durationVar]: `${duration}s`, [css.gapVar]: gap })}
    >
      <div className={trackClass}>
        <div className={css.group}>{children}</div>
        <div className={css.group} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
