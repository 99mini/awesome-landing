import { cx } from "../lib/cx";
import * as css from "./charts.css";

export interface ChartLegendItem {
  /** Unique key of the item */
  id: string;
  /** Name beside the swatch */
  label: string;
  /** CSS color of its swatch */
  color: string;
}

export interface ChartLegendProps {
  /** Entries in the order shown; match the chart's series order */
  items: readonly ChartLegendItem[];
  /** Class of the list */
  className?: string;
}

/** Names each series next to its color, so identity never rests on color alone. */
export function ChartLegend({ items, className }: ChartLegendProps) {
  return (
    <ul className={cx(css.legend, className)}>
      {items.map((item) => (
        <li key={item.id} className={css.legendItem}>
          <span aria-hidden="true" className={css.swatch} style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** Color of the series at `index` when it has none: the palette's slots in order */
export const seriesColor = (index: number, color?: string) =>
  color ?? `var(--chart-${(index % 8) + 1})`;
