import { useId, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as css from "./charts.css";

export interface ChartFrameLabels {
  /** Shown while `state` is `loading` */
  loading: string;
  /** Shown while `state` is `empty` */
  empty: string;
  /** Shown while `state` is `error` */
  error: string;
}

const LABELS: ChartFrameLabels = {
  loading: "Loading…",
  empty: "No data for this period",
  error: "The data could not be loaded",
};

export interface ChartFrameProps {
  /** Heading over the chart */
  title: ReactNode;
  /** A line under the title, such as the period or the unit */
  description?: ReactNode;
  /** Replaces the chart with a message of the same height */
  state?: "loading" | "empty" | "error";
  /** Height kept by the state message (240) */
  height?: number;
  /** Controls next to the title, such as a period select */
  actions?: ReactNode;
  /** The chart, shown when there is no `state` */
  children: ReactNode;
  /** Text the frame writes itself. Pass them to translate */
  labels?: Partial<ChartFrameLabels>;
  /** Class of the frame */
  className?: string;
}

/** A titled `<figure>` for a chart, with loading, empty and error states that keep its height. */
export function ChartFrame({
  title,
  description,
  state,
  height = 240,
  actions,
  children,
  labels: labelOverrides,
  className,
}: ChartFrameProps) {
  const labels = { ...LABELS, ...labelOverrides };
  const id = useId();
  return (
    <figure
      aria-labelledby={id}
      aria-busy={state === "loading" || undefined}
      className={cx(css.frame, className)}
    >
      <figcaption className={css.caption}>
        <span id={id} className={css.frameTitle}>
          {title}
        </span>
        {description && <span className={css.frameDescription}>{description}</span>}
      </figcaption>
      {actions}
      {state ? (
        <div
          role={state === "error" ? "alert" : undefined}
          className={css.message}
          style={{ minHeight: height }}
        >
          {labels[state]}
        </div>
      ) : (
        children
      )}
    </figure>
  );
}
