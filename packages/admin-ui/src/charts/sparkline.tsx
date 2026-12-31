import { useId, useRef } from "react";
import { cx } from "../lib/cx";
import * as hidden from "../lib/visually-hidden.css";
import { formatNumber } from "./number-format";
import * as css from "./charts.css";
import { areaPath, linePath, type Point } from "./paths";
import { linear } from "./scale";
import { useWidth } from "./use-width";

export interface SparklineSummary {
  /** First value, formatted */
  first: string;
  /** Last value, formatted */
  last: string;
  /** Lowest value, formatted */
  min: string;
  /** Highest value, formatted */
  max: string;
}

export interface SparklineLabels {
  /** What a screen reader hears after the label, built from the values */
  summary: (values: SparklineSummary) => string;
  /** Said when there is no value at all */
  empty: string;
}

const LABELS: SparklineLabels = {
  summary: ({ first, last, min, max }) =>
    `From ${first} to ${last}. Lowest ${min}, highest ${max}.`,
  empty: "No data.",
};

export interface SparklineProps {
  /** Accessible name, e.g. "Revenue, last 14 days" */
  label: string;
  /** Values in order; `null` leaves a gap in the line */
  values: readonly (number | null)[];
  /** Height in px (default 32); the width follows the container */
  height?: number;
  /** Tints the area under the line */
  area?: boolean;
  /** Formats the numbers in the spoken summary */
  formatValue?: (value: number) => string;
  /** Language of the default number format, such as "de" (default: the browser's); ignored with `formatValue` */
  locale?: string;
  /** Text the screen reader hears. Pass them to translate */
  labels?: Partial<SparklineLabels>;
  /** Class of the root element */
  className?: string;
}

// 선 굵기와 끝 점이 잘리지 않게 둘레에 남기는 여백
const PAD = 3;

/**
 * A small trend line without axes, for a metric card or a table cell. It is a picture: screen readers
 * hear the label and a summary computed from the values (first, last, lowest, highest).
 * Color with `--sparkline-color` (defaults to `--chart-1`).
 */
export function Sparkline({
  label,
  values,
  height = 32,
  area = false,
  formatValue: formatValueProp,
  locale,
  labels: labelOverrides,
  className,
}: SparklineProps) {
  const formatValue = formatValueProp ?? formatNumber(locale);
  const labels = { ...LABELS, ...labelOverrides };
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref);
  const id = useId();

  const present = values.filter((v): v is number => v !== null && Number.isFinite(v));
  const min = Math.min(...present);
  const max = Math.max(...present);
  const x = linear(0, Math.max(1, values.length - 1), PAD, Math.max(PAD, width - PAD));
  // 값이 모두 같으면 가운데 한 줄
  const y = min === max ? () => height / 2 : linear(min, max, height - PAD, PAD);
  const points: Point[] = values.map((v, i) =>
    v === null || !Number.isFinite(v) ? null : [x(i), y(v)],
  );
  const lastIndex = points.findLastIndex(Boolean);
  const last = points[lastIndex];

  const summary =
    present.length === 0
      ? labels.empty
      : labels.summary({
          first: formatValue(present[0] as number),
          last: formatValue(present.at(-1) as number),
          min: formatValue(min),
          max: formatValue(max),
        });

  return (
    <div ref={ref} className={cx(css.sparkline, className)}>
      <svg
        role="img"
        aria-label={label}
        aria-describedby={id}
        width={width}
        height={height}
        className={css.svg}
      >
        {width > 0 && present.length > 0 && (
          <>
            {area && <path d={areaPath(points, height)} fill="currentColor" opacity={0.16} />}
            <path
              d={linePath(points)}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {last && <circle cx={last[0]} cy={last[1]} r={3} fill="currentColor" />}
          </>
        )}
      </svg>
      <span id={id} className={hidden.visuallyHidden}>
        {summary}
      </span>
    </div>
  );
}
