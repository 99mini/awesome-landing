---
"@99mini/admin-ui": minor
---

Open a record from a table and show it in a side panel.

- `Drawer`: a side panel on the native modal `<dialog>`. Focus stays inside, Esc, the close button or a press on the backdrop closes it, the page behind is inert and stops scrolling, and focus returns to the control that opened it. `title`, `description`, `footer`, `side`; it slides in with a CSS transition (none with reduced motion).
- `DescriptionList`: a record's fields as `dt` / `dd` pairs, in one or more `columns`.
- `DataTable` `onRowOpen`: the first shown column's cell (or `openColumn`) becomes a button that opens the row, and a press elsewhere on the row opens it too, except on its controls or while selecting text. `currentRow` marks the open row with `aria-current`.
