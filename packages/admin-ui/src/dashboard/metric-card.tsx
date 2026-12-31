import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import * as hidden from "../lib/visually-hidden.css";
import * as css from "./metric-card.css";

export type MetricTrend = "up" | "down" | "flat";
export type MetricSentiment = "positive" | "negative" | "neutral";

export interface MetricDelta {
  /** The change as you want it shown, such as `12%` or `+340` */
  value: string;
  trend: MetricTrend;
  /**
   * Whether the change is good news; for `data-sentiment` styling. Defaults to up = positive,
   * down = negative (set it for metrics where less is better, such as errors).
   */
  sentiment?: MetricSentiment;
}

export interface MetricCardLabels {
  /** Read before the delta, since the arrow is hidden from screen readers */
  up: string;
  down: string;
  flat: string;
  /** Read in place of the value while `loading` */
  loading: string;
}

const LABELS: MetricCardLabels = { up: "Up", down: "Down", flat: "No change", loading: "Loading…" };

const GLYPH: Record<MetricTrend, string> = { up: "▲", down: "▼", flat: "" };

const SENTIMENT: Record<MetricTrend, MetricSentiment> = {
  up: "positive",
  down: "negative",
  flat: "neutral",
};

export interface MetricCardProps {
  /** Name of the metric */
  label: ReactNode;
  /** The value, formatted (use real numbers or ones your page computes) */
  value: ReactNode;
  delta?: MetricDelta;
  /** What the delta compares with, such as "vs last week" */
  comparison?: ReactNode;
  /** Extra content under the numbers, such as a sparkline */
  children?: ReactNode;
  /**
   * Shows a placeholder of the same height in place of the value, hides the change and `children`,
   * and marks the card busy, so an empty value is never read as a real one
   */
  loading?: boolean;
  labels?: Partial<MetricCardLabels>;
  className?: string;
  valueClassName?: string;
  deltaClassName?: string;
}

/**
 * A KPI: label, value and an optional change. The change carries `data-trend` and `data-sentiment`
 * so you can color it, and its direction is spelled out for screen readers, not shown by color alone.
 */
export function MetricCard({
  label,
  value,
  delta,
  comparison,
  children,
  loading = false,
  labels: labelOverrides,
  className,
  valueClassName,
  deltaClassName,
}: MetricCardProps) {
  const labels = { ...LABELS, ...labelOverrides };
  return (
    <div className={cx(css.root, className)} aria-busy={loading || undefined}>
      <dl className={css.list}>
        <dt className={css.label}>{label}</dt>
        <dd className={cx(css.value, valueClassName)}>
          {loading ? (
            <>
              {/* 값과 같은 줄 높이의 막대 — 값이 들어와도 카드 높이가 바뀌지 않는다 */}
              <span className={css.placeholder} aria-hidden="true" />
              <span className={hidden.visuallyHidden}>{labels.loading}</span>
            </>
          ) : (
            value
          )}
        </dd>
        {delta && !loading && (
          <dd
            data-trend={delta.trend}
            data-sentiment={delta.sentiment ?? SENTIMENT[delta.trend]}
            className={cx(css.delta, deltaClassName)}
          >
            {GLYPH[delta.trend] && <span aria-hidden="true">{GLYPH[delta.trend]}</span>}
            <span className={hidden.visuallyHidden}>{labels[delta.trend]} </span>
            <span>{delta.value}</span>
            {comparison && <span className={css.comparison}>{comparison}</span>}
          </dd>
        )}
      </dl>
      {!loading && children}
    </div>
  );
}
