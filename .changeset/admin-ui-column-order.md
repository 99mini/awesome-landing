---
"@99mini/admin-ui": minor
---

Columns can be reordered: `DataTable` takes `columnOrder`, and `DataTableColumnPicker` takes `columnOrder` / `onColumnOrderChange`, giving each column "Move up" and "Move down" buttons (`labels.moveUp` / `labels.moveDown`). Focus stays on the moved column's button. Pinned columns still go to their edge.
