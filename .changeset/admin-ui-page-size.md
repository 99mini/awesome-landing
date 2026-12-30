---
"@99mini/admin-ui": minor
---

`DataTable`: a rows-per-page choice and the shown range.

- `pageSizeOptions` adds a "Rows per page" select below the table; changing it goes back to page 1. `pageSize` can now be controlled or set once with `defaultPageSize` (20), with `onPageSizeChange`.
- The footer says which rows are shown, e.g. "Showing 1 to 20 of 139" (`labels.rangeStatus`), counting `rowCount` for server data.
