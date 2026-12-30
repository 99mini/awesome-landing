# @99mini/admin-ui

## 0.3.0

### Minor Changes

- 8be1683: Add `Sparkline` to `@99mini/admin-ui/charts`: a small trend line without axes, for a metric card or a table cell.

  - `values` in order (`null` leaves a gap), `height` (default 32), `area` to tint under the line. The width follows the container.
  - Screen readers hear the `label` and a summary computed from the values (first, last, lowest, highest), formatted with `formatValue`; the wording is in `labels`.
  - Color with `--sparkline-color`, which defaults to `--chart-1`.

## 0.2.0

### Minor Changes

- f65b8de: Add `StatusBadge`: a state shown as an icon and words, e.g. "Paid" or "Failed".

  - `tone`: `neutral`, `info`, `success`, `warning` or `danger`. Each tone has its own icon shape, so the state never depends on color alone; the text carries the meaning.
  - Colors are the fixed status steps as `--status-*` custom properties on the document root, separate from the chart palette; override them on `:root` or any ancestor.
  - `icon` replaces the icon, or `false` leaves it out.

## 0.1.1

### Patch Changes

- 289b5f1: Charts: fix two layout and theming bugs.

  - Charts now shrink with their container. The drawn SVG used to hold the grid column at its old width, so a chart that had been wide stayed wide (and overflowed) after the window or container narrowed.
  - The `--chart-1` … `--chart-8` palette is now set on the document root, so overriding it on `:root` or any ancestor works as documented. It used to be set on each chart, which hid an ancestor's values.

## 0.1.0

### Minor Changes

- 6bff768: First public release of `@99mini/admin-ui`: accessible, unstyled React parts for admin dashboards.

  - `DataTable` with sorting, pagination, selection, bulk actions, hideable and pinned columns, and `DataTableColumnPicker`
  - `FilterBar` with search, select and date range filters, chips and a clear button
  - Layout: `AdminShell`, `AdminNav`, `Breadcrumbs`, `PageHeader`, `Panel`, `MetricCard`, `DashboardGrid`
  - `CommandMenu` with keyboard shortcuts and recent commands
  - `Calendar` month grid with events and keyboard date selection
  - `@99mini/admin-ui/charts`: line, area, bar and donut charts with keyboard reading and a data table
  - `@99mini/admin-ui/flow`: read-only flow diagrams with `FlowView`
