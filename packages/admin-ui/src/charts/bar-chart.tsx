import { CartesianChart, type CartesianChartProps } from "./cartesian";

export type BarChartProps<Row> = CartesianChartProps<Row>;

/**
 * Magnitudes by category, as vertical bars grouped per row with 2px between them and rounded ends.
 * Hover or focus it and use ←/→ to read a category; a hidden table carries all the numbers.
 */
export function BarChart<Row>(props: BarChartProps<Row>) {
  return <CartesianChart kind="bar" {...props} />;
}
