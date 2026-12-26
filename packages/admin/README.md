# @99mini/admin

Composable React primitives for admin and back-office dashboards ([#60](https://github.com/99mini/awesome-landing/issues/60)). Private for now: used from source inside this repository, not yet published.

Like `@99mini/interactions`, each component ships behavior and structure only. Defaults sit in `:where()` with system colors, so your classes always win. Data fetching and routing stay yours.

## DataTable

```tsx
import { DataTable, type DataTableColumn } from "@99mini/admin";

const columns: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id, sortValue: (o) => o.id },
  {
    id: "total",
    header: "Total",
    cell: (o) => money(o.total),
    sortValue: (o) => o.total,
    align: "end",
  },
];

<DataTable label="Orders" rows={orders} columns={columns} getRowId={(o) => o.id} selectable />;
```

- Sorting: a column with `sortValue` gets a sort button in its header (`aria-sort`); ascending, descending, then off. Empty values go last.
- Pagination: `pageSize` (20), `page` / `onPageChange`, from 1. Hidden when everything fits on one page.
- Selection: `selectable`, `selection` / `onSelectionChange`. Kept across sorting and pages; the header checkbox covers the current page.
- States: `loading`, `error`, `empty`.
- Server data: pass `rowCount` and the current page as `rows`. The table then neither sorts nor slices; fetch when `page` or `sort` changes (sorting goes back to page 1 in the same update).
- Bulk actions: `bulkActions={(selection, clear) => ...}` shows your buttons above the table with the count and a clear button while rows are selected.
- Hiding columns: pass `hiddenColumns`, and share the same state with `DataTableColumnPicker` (a Popover checklist from `@99mini/interactions`). `hideable: false` keeps a column always shown; the last shown column cannot be hidden.
- Pinned columns: `pin: "start" | "end"` keeps a column in view while the table scrolls sideways; pinned columns move to that edge, and the checkbox column pins with the start ones.
- Sticky header: give `scrollerClassName` a `max-height`; the header row stays while the rows scroll.
- Every built-in text is in `labels`.
