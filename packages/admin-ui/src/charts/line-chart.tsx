import { CartesianChart, type CartesianChartProps } from "./cartesian";

export type LineChartProps<Row> = CartesianChartProps<Row>;

/**
 * Values over time or an ordered axis, one 2px line per series. Hover or focus it and use ←/→ to read
 * every series at a point; a hidden table carries all the numbers for screen readers.
 */
export function LineChart<Row>(props: LineChartProps<Row>) {
  return <CartesianChart kind="line" {...props} />;
}

export type AreaChartProps<Row> = CartesianChartProps<Row>;

/** A line chart with each series' area tinted down to the baseline (not stacked). */
export function AreaChart<Row>(props: AreaChartProps<Row>) {
  return <CartesianChart kind="area" {...props} />;
}
