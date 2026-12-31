import type { CSSProperties, ReactNode } from "react";
import { cx } from "../lib/cx";
// 계열 팔레트(--chart-1…)는 charts.css 가 문서 루트에 둔다 — BarList 만 쓰는 앱에도 오게 가져온다
import "./charts.css";
import { formatNumber } from "./number-format";
import * as css from "./bar-list.css";

export interface BarListItem {
  /** Unique key of the item */
  id: string;
  /** Name shown above the bar */
  label: ReactNode;
  /** Value shown beside the name and measured by the bar */
  value: number;
}

export interface BarListProps {
  /** Accessible name of the list, e.g. "Top customers by revenue" */
  label: string;
  /** Shown in the order given; sort them yourself */
  items: readonly BarListItem[];
  /** Formats the values (default: as they are, with grouping) */
  formatValue?: (value: number) => string;
  /** Language of the default number format, such as "de" (default: the browser's); ignored with `formatValue` */
  locale?: string;
  /** Value of a full bar (default: the largest value) */
  max?: number;
  /** Shown when there are no items */
  empty?: ReactNode;
  /** Class of the list (or of the empty message) */
  className?: string;
}

/**
 * A ranked list of named values: each row shows its name and value as text, with a thin bar under
 * them for comparison. Plain HTML, no axes or legend; color with `--bar-list-color` (default `--chart-1`).
 */
export function BarList({
  label,
  items,
  formatValue: formatValueProp,
  locale,
  max,
  empty = "No data.",
  className,
}: BarListProps) {
  const formatValue = formatValueProp ?? formatNumber(locale);
  const top = max ?? Math.max(0, ...items.map((item) => item.value));
  if (items.length === 0) return <p className={cx(css.empty, className)}>{empty}</p>;
  return (
    <ol aria-label={label} className={cx(css.root, className)}>
      {items.map((item) => {
        // 0~1 로 자른다 — 음수·범위 밖 값도 글자는 그대로
        const share = top > 0 ? Math.min(1, Math.max(0, item.value / top)) : 0;
        return (
          <li key={item.id} className={css.item}>
            <span className={css.name}>{item.label}</span>
            <span className={css.value}>{formatValue(item.value)}</span>
            <span
              className={css.track}
              aria-hidden="true"
              style={{ "--bar-share": share } as CSSProperties}
            >
              <span className={css.bar} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}
