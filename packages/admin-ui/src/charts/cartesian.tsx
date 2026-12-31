import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "../lib/cx";
import * as hidden from "../lib/visually-hidden.css";
import { formatNumber } from "./number-format";
import * as css from "./charts.css";
import { ChartLegend, seriesColor } from "./legend";
import { linear, niceTicks, spreadIndexes } from "./scale";
import { areaPath, linePath } from "./paths";
import { useWidth } from "./use-width";

// 차트 판은 포커스를 받아 ←/→ 로 값을 읽는 진입점이다 — 이름 붙은 group 이 맞고(fieldset 은 폼 묶음),
// 키 입력은 판 자체가 받는다
/* oxlint-disable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/prefer-tag-over-role */

export interface ChartSeries<Row> {
  /** Unique key of the series */
  id: string;
  /** Name in the legend, tooltip and data table */
  label: string;
  /** The value for a row; null leaves a gap */
  value: (row: Row) => number | null;
  /** CSS color; defaults to the palette slot for its position (`--chart-1` …) */
  color?: string;
}

export interface CartesianChartProps<Row> {
  /** Accessible name of the chart; also the caption of its data table */
  label: string;
  /** One point per row, in the order shown along the x axis */
  rows: readonly Row[];
  /** Category or time label of a row, shown on the x axis */
  x: (row: Row) => string;
  /** Name of what `x` gives, such as "Day"; heads the first column of the data table ("Category") */
  xLabel?: string;
  /** Up to 8 series; fold the rest into an "Other" series */
  series: readonly ChartSeries<Row>[];
  /** Plot height in px (240) */
  height?: number;
  /** Formats values on the axis, in the tooltip and in the data table */
  formatValue?: (value: number) => string;
  /** Language of the default number format, such as "de" (default: the browser's); ignored with `formatValue` */
  locale?: string;
  /** Lower and upper bound of the value axis; defaults to 0 and the largest value, rounded */
  domain?: readonly [number, number];
  /** Shows a legend; by default only for two or more series (a single series is named by the title) */
  legend?: boolean;
  /**
   * Line and area charts: names each series at its last value, beside the line, so the eye need not go
   * back to the legend. Best for up to four series; the legend stays
   */
  directLabels?: boolean;
  /** Class of the root element */
  className?: string;
}

type Kind = "line" | "area" | "bar";

const MARGIN = { top: 8, right: 12, bottom: 28, left: 48 };
// 선 끝 이름: 선과의 간격 · 색 표시 길이 · 글자 사이, 이름끼리 최소 세로 간격, 글자 폭 어림(12px 글꼴)
const LABEL = { gap: 6, mark: 8, text: 4, spacing: 14, charWidth: 7, max: 140 };

/** Line, area and bar charts share axes, the hover/keyboard layer, the legend and the data table */
export function CartesianChart<Row>({
  kind,
  label,
  rows,
  x,
  xLabel = "Category",
  series,
  height = 240,
  formatValue: formatValueProp,
  locale,
  domain,
  legend,
  directLabels = false,
  className,
}: CartesianChartProps<Row> & { kind: Kind }) {
  const formatValue = formatValueProp ?? formatNumber(locale);
  const plotRef = useRef<HTMLDivElement>(null);
  const width = useWidth(plotRef);
  const [active, setActive] = useState<number | null>(null);

  const colored = series.map((s, i) => ({ ...s, color: seriesColor(i, s.color) }));
  const values = colored.flatMap((s) => rows.map((r) => s.value(r)).filter((v) => v !== null));
  const ticks = niceTicks(
    domain?.[0] ?? Math.min(0, ...values),
    domain?.[1] ?? Math.max(0, ...values),
    Math.max(2, Math.floor(height / 48)),
  );
  const [low = 0, high = 1] = [ticks[0], ticks.at(-1)];

  // 선 끝 이름이 들어갈 자리를 오른쪽에 둔다
  const labeled = directLabels && kind !== "bar";
  const right = labeled
    ? Math.min(
        LABEL.max,
        LABEL.gap +
          LABEL.mark +
          LABEL.text +
          Math.max(0, ...colored.map((s) => s.label.length)) * LABEL.charWidth,
      ) + MARGIN.right
    : MARGIN.right;
  const inner = {
    width: Math.max(0, width - MARGIN.left - right),
    height: height - MARGIN.top - MARGIN.bottom,
  };
  const y = linear(low, high, MARGIN.top + inner.height, MARGIN.top);
  const n = rows.length;
  // 막대는 칸(band)의 가운데, 선은 양 끝까지 고르게
  const band = n > 0 ? inner.width / n : 0;
  const xAt = (i: number) =>
    kind === "bar" || n === 1
      ? MARGIN.left + band * (i + 0.5)
      : MARGIN.left + (i * inner.width) / (n - 1);
  const labelIndexes = spreadIndexes(n, Math.max(2, Math.floor(inner.width / 72)));

  const nearest = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || n === 0) return null;
    const px = clientX - rect.left;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(xAt(i) - px) < Math.abs(xAt(best) - px)) best = i;
    return best;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = n - 1;
    const current = active ?? -1;
    const next: Record<string, number> = {
      ArrowRight: Math.min(last, current + 1),
      ArrowLeft: Math.max(0, current - 1),
      Home: 0,
      End: last,
    };
    if (event.key === "Escape") return setActive(null);
    if (!(event.key in next) || n === 0) return;
    event.preventDefault();
    setActive(next[event.key] ?? 0);
  };

  const showLegend = legend ?? colored.length > 1;
  const activeRow = active === null ? undefined : rows[active];

  return (
    <div className={cx(css.root, className)}>
      {showLegend && <ChartLegend items={colored} />}
      {/* 판에 포커스하면 ←/→ 로 값을 하나씩 읽는다 — 값은 툴팁의 live region 이 알린다 */}
      <div
        ref={plotRef}
        role="group"
        tabIndex={0}
        aria-label={label}
        className={css.plot}
        style={{ height }}
        onKeyDown={onKeyDown}
        onPointerMove={(event: PointerEvent) => setActive(nearest(event.clientX))}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
      >
        {width > 0 && (
          <svg aria-hidden="true" width={width} height={height} className={css.svg}>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={width - right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className={tick === 0 ? css.baseline : css.grid}
                />
                <text x={MARGIN.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle">
                  {formatValue(tick)}
                </text>
              </g>
            ))}
            {labelIndexes.map((i) => (
              <text
                key={i}
                x={xAt(i)}
                y={height - 8}
                textAnchor={
                  kind !== "bar" && i === 0
                    ? "start"
                    : kind !== "bar" && i === n - 1
                      ? "end"
                      : "middle"
                }
              >
                {rows[i] ? x(rows[i]) : ""}
              </text>
            ))}
            {kind !== "bar" && active !== null && (
              <line
                x1={xAt(active)}
                x2={xAt(active)}
                y1={MARGIN.top}
                y2={MARGIN.top + inner.height}
                className={css.crosshair}
              />
            )}
            {kind === "bar"
              ? colored.map((s, si) => {
                  // 묶음 막대: 칸의 70% 를 계열 수로 나누고 사이에 2px
                  const group = band * 0.7;
                  const barWidth = Math.max(1, (group - 2 * (colored.length - 1)) / colored.length);
                  return (
                    <g key={s.id} fill={s.color}>
                      {rows.map((row, i) => {
                        const v = s.value(row);
                        if (v === null) return null;
                        const left =
                          MARGIN.left + band * i + (band - group) / 2 + si * (barWidth + 2);
                        return (
                          <path
                            key={i}
                            d={barPath(left, barWidth, y(Math.max(0, low)), y(v))}
                            opacity={active === null || active === i ? 1 : 0.55}
                          />
                        );
                      })}
                    </g>
                  );
                })
              : colored.map((s) => {
                  const points = rows.map((row, i) => {
                    const v = s.value(row);
                    return v === null ? null : ([xAt(i), y(v)] as const);
                  });
                  return (
                    <g key={s.id}>
                      {kind === "area" && (
                        <path
                          d={areaPath(points, y(Math.max(0, low)))}
                          fill={s.color}
                          opacity={0.16}
                        />
                      )}
                      <path d={linePath(points)} fill="none" stroke={s.color} strokeWidth={2} />
                      {active !== null && points[active] && (
                        <circle
                          cx={points[active][0]}
                          cy={points[active][1]}
                          r={4}
                          fill={s.color}
                          // 겹친 점이 구분되게 바탕색 테두리
                          stroke="Canvas"
                          strokeWidth={2}
                        />
                      )}
                    </g>
                  );
                })}
            {labeled && (
              <g>
                {endLabels(
                  colored.map((s) => {
                    const last = rows.findLastIndex((row) => s.value(row) !== null);
                    const row = rows[last];
                    const v = row === undefined ? null : s.value(row);
                    return {
                      id: s.id,
                      label: s.label,
                      color: s.color,
                      x: xAt(last),
                      y: v === null ? null : y(v),
                    };
                  }),
                  MARGIN.top,
                  MARGIN.top + inner.height,
                ).map((l) => (
                  <g key={l.id}>
                    <line
                      x1={l.x + LABEL.gap}
                      x2={l.x + LABEL.gap + LABEL.mark}
                      y1={l.y}
                      y2={l.y}
                      stroke={l.color}
                      strokeWidth={2}
                    />
                    <text
                      x={l.x + LABEL.gap + LABEL.mark + LABEL.text}
                      y={l.y}
                      dominantBaseline="middle"
                      data-direct-label=""
                    >
                      {l.label}
                    </text>
                  </g>
                ))}
              </g>
            )}
          </svg>
        )}
        <div
          aria-live="polite"
          className={activeRow ? css.tooltip : hidden.visuallyHidden}
          style={
            activeRow && active !== null
              ? xAt(active) > width / 2
                ? { right: width - xAt(active) + 12 }
                : { left: xAt(active) + 12 }
              : undefined
          }
        >
          {activeRow && (
            <>
              <span className={css.tooltipTitle}>{x(activeRow)}</span>
              {colored.map((s) => {
                const v = s.value(activeRow);
                return (
                  <span key={s.id} className={css.tooltipRow}>
                    <span
                      aria-hidden="true"
                      className={css.swatch}
                      style={{ background: s.color }}
                    />
                    {s.label}
                    <span className={css.tooltipValue}>{v === null ? "–" : formatValue(v)}</span>
                  </span>
                );
              })}
            </>
          )}
        </div>
      </div>
      <ChartDataTable
        caption={label}
        head={[xLabel, ...colored.map((s) => s.label)]}
        rows={rows.map((row) => [
          x(row),
          ...colored.map((s) => {
            const v = s.value(row);
            return v === null ? "" : formatValue(v);
          }),
        ])}
      />
    </div>
  );
}

interface EndLabel {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number | null;
}

/**
 * Places each series' name at its last value, then nudges them apart (at least LABEL.spacing) so they
 * never overlap, staying between `top` and `bottom`. Series without any value get no label.
 * Moves the `y` of the given objects (made fresh for each render)
 */
function endLabels(labels: readonly EndLabel[], top: number, bottom: number) {
  const placed = labels
    .filter((l): l is EndLabel & { y: number } => l.y !== null)
    .toSorted((a, b) => a.y - b.y);
  // 위에서 아래로 밀고, 바닥을 넘으면 아래에서 위로 다시 민다
  for (let i = 1; i < placed.length; i++) {
    const prev = placed[i - 1] as { y: number };
    const label = placed[i] as { y: number };
    label.y = Math.max(label.y, prev.y + LABEL.spacing);
  }
  for (let i = placed.length - 1; i >= 0; i--) {
    const label = placed[i] as { y: number };
    const below = placed[i + 1];
    label.y = Math.min(label.y, below ? below.y - LABEL.spacing : bottom);
    label.y = Math.max(label.y, top);
  }
  return placed;
}

/** A bar from the baseline with the far end rounded (4px), for positive and negative values */
function barPath(left: number, width: number, base: number, top: number) {
  const height = Math.abs(base - top);
  const r = Math.min(4, width / 2, height);
  const right = left + width;
  if (top <= base) {
    return `M${left},${base}V${top + r}Q${left},${top} ${left + r},${top}H${right - r}Q${right},${top} ${right},${top + r}V${base}Z`;
  }
  return `M${left},${base}V${top - r}Q${left},${top} ${left + r},${top}H${right - r}Q${right},${top} ${right},${top - r}V${base}Z`;
}

/** The chart's numbers as a table for screen readers (hidden on screen) */
export function ChartDataTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <table className={hidden.visuallyHidden}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((cell, i) => (
            <th key={i} scope="col">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r}>
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={i}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
