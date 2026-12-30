---
"@99mini/admin-ui": minor
---

Add `Sparkline` to `@99mini/admin-ui/charts`: a small trend line without axes, for a metric card or a table cell.

- `values` in order (`null` leaves a gap), `height` (default 32), `area` to tint under the line. The width follows the container.
- Screen readers hear the `label` and a summary computed from the values (first, last, lowest, highest), formatted with `formatValue`; the wording is in `labels`.
- Color with `--sparkline-color`, which defaults to `--chart-1`.
