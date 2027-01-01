import { useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import * as hidden from "../lib/visually-hidden.css";
import { ChartDataTable } from "./cartesian";
import { formatNumber, formatPercent } from "./number-format";
import * as css from "./charts.css";
import { ChartLegend, seriesColor } from "./legend";

// 차트 판은 포커스를 받아 ←/→ 로 값을 읽는 진입점이다 — 이름 붙은 group 이 맞고(fieldset 은 폼 묶음),
// 키 입력은 판 자체가 받는다
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/prefer-tag-over-role */

export interface DonutSlice {
  /** Unique key of the slice */
  id: string;
  /** Name in the legend and data table */
  label: string;
  /** Size of the slice; shares are computed from the total */
  value: number;
  /** CSS color; defaults to the palette slot for its position */
  color?: string;
}

export interface DonutChartLabels {
  /** Header of the names column in the data table */
  name: string;
  /** Header of the values column */
  value: string;
  /** Header of the percentage column */
  share: string;
}

const LABELS: DonutChartLabels = { name: "Name", value: "Value", share: "Share" };

export interface DonutChartProps {
  /** Accessible name; also the caption of its data table */
  label: string;
  /** Parts of one whole, up to 8 (fold the rest into "Other") */
  items?: readonly DonutSlice[];
  /** @deprecated Use `items`, the name `BarList` uses. Removed in 1.0 */
  data?: readonly DonutSlice[];
  /** Diameter in px (180) */
  size?: number;
  /** Ring thickness in px (28) */
  thickness?: number;
  /** Inside the ring, such as the total */
  center?: ReactNode;
  /** Formats the values in the tooltip and data table (default: with grouping) */
  formatValue?: (value: number) => string;
  /** Language of the default number format, such as "de" (default: the browser's); ignored with `formatValue` */
  locale?: string;
  /** Text the chart writes itself. Pass them to translate */
  labels?: Partial<DonutChartLabels>;
  /** Class of the root element */
  className?: string;
}

/**
 * Shares of a whole as a ring, with a legend. Hover a slice, or focus the ring and use ←/→,
 * to read its value and share.
 */
export function DonutChart({
  label,
  items,
  data,
  size = 180,
  thickness = 28,
  center,
  formatValue: formatValueProp,
  locale,
  labels: labelOverrides,
  className,
}: DonutChartProps) {
  const formatValue = formatValueProp ?? formatNumber(locale);
  const percent = formatPercent(locale);
  const labels = { ...LABELS, ...labelOverrides };
  const [active, setActive] = useState<number | null>(null);
  const slices = (items ?? data ?? []).map((d, i) => ({ ...d, color: seriesColor(i, d.color) }));
  const total = slices.reduce((sum, d) => sum + Math.max(0, d.value), 0);
  const r = size / 2;
  const mid = r - thickness / 2;

  // 앞 조각들의 합에서 시작 각을 구한다
  const sweeps = slices.map((slice) =>
    total > 0 ? (Math.max(0, slice.value) / total) * Math.PI * 2 : 0,
  );
  const arcs = slices.map((slice, i) => {
    const start = -Math.PI / 2 + sweeps.slice(0, i).reduce((sum, a) => sum + a, 0);
    return { slice, start, end: start + (sweeps[i] ?? 0) };
  });

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const n = slices.length;
    if (n === 0) return;
    const current = active ?? -1;
    const keys: Record<string, number> = {
      ArrowRight: (current + 1) % n,
      ArrowDown: (current + 1) % n,
      ArrowLeft: (current - 1 + n) % n,
      ArrowUp: (current - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    if (event.key === "Escape") return setActive(null);
    if (!(event.key in keys)) return;
    event.preventDefault();
    setActive(keys[event.key] ?? 0);
  };

  const current = active === null ? undefined : slices[active];

  return (
    <div className={cx(css.root, css.donut, className)}>
      <div
        role="group"
        tabIndex={0}
        aria-label={label}
        className={css.plot}
        style={{ width: size, height: size }}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
      >
        <svg aria-hidden="true" width={size} height={size} className={css.svg}>
          {arcs.map(({ slice, start, end }, i) =>
            end > start ? (
              <path
                key={slice.id}
                d={arcPath(r, mid, start, end)}
                fill="none"
                stroke={slice.color}
                strokeWidth={active === i ? thickness + 4 : thickness}
                onPointerEnter={() => setActive(i)}
              />
            ) : null,
          )}
          {/* 조각 사이 2px 바탕색 틈 */}
          {arcs.length > 1 &&
            arcs.map(({ slice, start }) => (
              <line
                key={slice.id}
                x1={r + (mid - thickness / 2 - 3) * Math.cos(start)}
                y1={r + (mid - thickness / 2 - 3) * Math.sin(start)}
                x2={r + (mid + thickness / 2 + 3) * Math.cos(start)}
                y2={r + (mid + thickness / 2 + 3) * Math.sin(start)}
                stroke="Canvas"
                strokeWidth={2}
              />
            ))}
        </svg>
        {center && <div className={css.donutCenter}>{center}</div>}
        <div
          aria-live="polite"
          className={current ? css.tooltip : hidden.visuallyHidden}
          style={{ left: size + 8 }}
        >
          {current && (
            <>
              <span className={css.tooltipTitle}>{current.label}</span>
              <span className={css.tooltipRow}>
                {formatValue(current.value)}
                <span className={css.tooltipValue}>
                  {percent(total > 0 ? current.value / total : 0)}
                </span>
              </span>
            </>
          )}
        </div>
      </div>
      <ChartLegend items={slices} />
      <ChartDataTable
        caption={label}
        head={[labels.name, labels.value, labels.share]}
        rows={slices.map((s) => [
          s.label,
          formatValue(s.value),
          percent(total > 0 ? s.value / total : 0),
        ])}
      />
    </div>
  );
}

/** An arc along the ring's middle; a full circle is drawn as two halves */
function arcPath(r: number, radius: number, start: number, end: number) {
  const point = (a: number) => `${r + radius * Math.cos(a)},${r + radius * Math.sin(a)}`;
  if (end - start >= Math.PI * 2 - 1e-6) {
    const half = start + Math.PI;
    return `M${point(start)}A${radius},${radius} 0 1 1 ${point(half)}A${radius},${radius} 0 1 1 ${point(start)}`;
  }
  const large = end - start > Math.PI ? 1 : 0;
  return `M${point(start)}A${radius},${radius} 0 ${large} 1 ${point(end)}`;
}
