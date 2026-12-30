import { assignInlineVars } from "@vanilla-extract/dynamic";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./dashboard-grid.css";

export interface DashboardGridProps {
  /** Columns on wide containers (4); 2 between 560px and 900px of container width, 1 below */
  columns?: number;
  children: ReactNode;
  className?: string;
}

/**
 * Responsive grid for cards and panels. It follows its own width (a container query), not the
 * viewport, so it fits beside a sidebar too.
 */
export function DashboardGrid({ columns = 4, children, className }: DashboardGridProps) {
  return (
    <div className={css.container}>
      <div
        className={cx(css.grid, className)}
        style={assignInlineVars({ [css.columnsVar]: String(columns) })}
      >
        {children}
      </div>
    </div>
  );
}

export interface DashboardGridItemProps {
  /** Columns the item takes; capped to what the grid has at its current width */
  span?: number;
  /** Rows the item takes */
  rowSpan?: number;
  children: ReactNode;
  className?: string;
}

/** An item that takes more than one column or row of a `DashboardGrid`. */
export function DashboardGridItem({
  span = 1,
  rowSpan,
  children,
  className,
}: DashboardGridItemProps) {
  return (
    <div
      className={cx(css.item, className)}
      style={{
        ...assignInlineVars({ [css.spanVar]: String(span) }),
        gridRow: rowSpan ? `span ${rowSpan}` : undefined,
      }}
    >
      {children}
    </div>
  );
}
