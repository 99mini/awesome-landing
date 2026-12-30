---
"@99mini/admin-ui": minor
---

Add `toCsv` and `downloadCsv` to export table rows as CSV from the same column definitions, and an optional `exportValue` on `DataTableColumn`. Cells are quoted per RFC 4180, and strings that would run as a spreadsheet formula get a leading `'`.
