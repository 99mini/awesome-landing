---
"@99mini/admin-ui": patch
---

DataTable sorts only when `rows` or the sort changes, and reads each row's `sortValue` once per sort. With thousands of rows, selecting or expanding a row no longer sorts them all again. Pass a new `rows` array when the data changes.
