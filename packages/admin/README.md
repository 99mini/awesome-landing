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

## FilterBar

```tsx
import { FilterBar, type FilterDefinition, type FilterValues } from "@99mini/admin";

const filters: FilterDefinition[] = [
  { type: "search", id: "q", label: "Search orders", placeholder: "Order or customer" },
  { type: "select", id: "status", label: "Status", multiple: true, options: statusOptions },
  { type: "dateRange", id: "placed", label: "Placed", presets },
];

const [values, setValues] = useState<FilterValues>({});
<FilterBar label="Order filters" filters={filters} values={values} onValuesChange={setValues} />;
```

- It only holds the values, by filter id: narrow your rows or your query with them. A missing or empty value means the filter is off (`isFilterActive`).
- Search: a search field; its value is a string.
- Select: a Popover with the options; single select (`Select` from `@99mini/interactions`, with an "Any" option) gives a string, `multiple` gives a checklist and a `string[]`.
- Date range: a Popover with `DateRangePicker` fields and your `presets`; the value is `{ start?, end? }` in `YYYY-MM-DD`.
- Active select and date filters show as chips with a remove button, and "Clear filters" turns every filter off. Filter buttons summarize their value too.
- Wrapped in a `<search>` landmark named by `label`. Extra controls (such as `DataTableColumnPicker`) go in `children`.
- Every built-in text is in `labels`.
