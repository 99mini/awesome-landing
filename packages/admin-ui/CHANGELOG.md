# @99mini/admin-ui

## 1.0.13

### Patch Changes

- Updated dependencies [4e07e57]
  - @99mini/interactions@1.0.0

## 1.0.12

### Patch Changes

- Updated dependencies [71ffb1a]
  - @99mini/interactions@0.21.0

## 1.0.11

### Patch Changes

- Updated dependencies [399912d]
  - @99mini/interactions@0.20.0

## 1.0.10

### Patch Changes

- Updated dependencies [4f0fd50]
  - @99mini/interactions@0.19.0

## 1.0.9

### Patch Changes

- Updated dependencies [ea7d9fc]
- Updated dependencies [edd92aa]
- Updated dependencies [2d06d12]
  - @99mini/interactions@0.18.0

## 1.0.8

### Patch Changes

- Updated dependencies [0a21ba2]
  - @99mini/interactions@0.17.0

## 1.0.7

### Patch Changes

- Updated dependencies [e34275e]
- Updated dependencies [406b11a]
- Updated dependencies [4660fd3]
  - @99mini/interactions@0.16.0

## 1.0.6

### Patch Changes

- Updated dependencies [b01e73d]
- Updated dependencies [1b16aea]
  - @99mini/interactions@0.15.0

## 1.0.5

### Patch Changes

- Updated dependencies [9239ab1]
  - @99mini/interactions@0.14.0

## 1.0.4

### Patch Changes

- Updated dependencies [378a3a6]
  - @99mini/interactions@0.13.0

## 1.0.3

### Patch Changes

- Updated dependencies [104f548]
  - @99mini/interactions@0.12.0

## 1.0.2

### Patch Changes

- Updated dependencies [0635833]
  - @99mini/interactions@0.11.0

## 1.0.1

### Patch Changes

- Updated dependencies [1c343c4]
  - @99mini/interactions@0.10.0

## 1.0.0

### Major Changes

- 014c989: 1.0: removes the names 0.x marked deprecated. Switch to the new names (they all work in 0.47) before upgrading; the README's "Migrating from 0.x" table lists them.

  - `DataTableColumnPicker`: `hidden` / `onHiddenChange` → `hiddenColumns` / `onHiddenColumnsChange`
  - `ActionMenu`: `menuClassName` → `panelClassName`
  - `Calendar`: `onEventClick` → `onEventOpen`, `labels.noEvents` → `labels.empty`
  - Types: `ActivityItem`, `BreadcrumbItem`, `DescriptionItem` → `ActivityFeedItem`, `BreadcrumbsItem`, `DescriptionListItem`
  - `CommandMenu`: `shortcuts` (boolean) → `enableShortcuts`
  - `DonutChart`: `data` → `items` (required)
  - `Person`: `detail` → `description`
  - `SavedViews`: `current` / `onSelect` → `activeView` / `onViewSelect` (required)
  - `FlowView`: `selected` → `selectedNode`

  No behavior, style or CSS variable changes.

## 0.47.0

### Minor Changes

- 935f170: New names for the last props decided before 1.0; the old ones still work, are marked deprecated and are removed in 1.0:

  - `CommandMenu`: `enableShortcuts` replaces the boolean `shortcuts`, which is the name of `ShortcutHelp`'s list.
  - `DonutChart`: `items` replaces `data`, like `BarList`.
  - `Person`: `description` replaces `detail`, like the other components.
  - `SavedViews`: `activeView` and `onViewSelect` replace `current` and `onSelect`.
  - `FlowView`: `selectedNode` replaces `selected`, the pair of `onNodeSelect`.

  `ChartFrame` keeps `state`: the frame shows one message at a time, so one value rules out impossible combinations.

## 0.46.1

### Patch Changes

- eceb9cd: In AdminShell's collapsed sidebar, a link's name now shows in a bubble beside the rail when you point at it or reach it with the keyboard, replacing the `title` tooltip that only the pointer could see.

## 0.46.0

### Minor Changes

- 60ee7d5: The dialogs' inner parts take a class: `Drawer`, `ConfirmDialog` and `ShortcutHelp` take `panelClassName` for the panel inside the `<dialog>`, and `ShortcutHelp` takes `bodyClassName` like Drawer.

## 0.45.0

### Minor Changes

- 6d1fcec: In a narrow Calendar (560px or less, measured on the calendar itself), the month view shows each event as a dot in a 24px target in place of a title cut down to a few letters. Event buttons keep their names for screen readers, and wider calendars look as before.

## 0.44.0

### Minor Changes

- c8f5bb2: `DataTableColumnPicker` takes `onReset`, which adds a "Reset columns" button (`labels.reset`) at the end of the panel so people can put back the hidden columns, order and widths you keep.

## 0.43.2

### Patch Changes

- c3dbc9d: In AdminShell's collapsed sidebar, AdminNav items with a `badge` show a small dot on their corner, so a waiting count stays visible; the number is still read with the link.

## 0.43.1

### Patch Changes

- f9f1615: In AdminShell's collapsed sidebar, AdminNav links get a `title` with their name, so pointing at an icon shows what it is. Expanded, the name is on screen and there is no title.

## 0.43.0

### Minor Changes

- 8b31636: AdminShell can narrow its sidebar to a rail of icons on wide screens: `collapsible` adds the button, and `sidebarCollapsed` / `defaultSidebarCollapsed` / `onSidebarCollapsedChange` hold the state (`labels.collapseSidebar` / `labels.expandSidebar`, width `--admin-sidebar-collapsed-width`). AdminNav keeps link names, section titles and badges for screen readers, and items without an `icon` show their first letter.

## 0.42.0

### Minor Changes

- 5c915e7: Columns can be reordered: `DataTable` takes `columnOrder`, and `DataTableColumnPicker` takes `columnOrder` / `onColumnOrderChange`, giving each column "Move up" and "Move down" buttons (`labels.moveUp` / `labels.moveDown`). Focus stays on the moved column's button. Pinned columns still go to their edge.

## 0.41.0

### Minor Changes

- 0cffa8f: More parts take a class: `Panel` takes `titleClassName` (like PageHeader), and `Drawer` and `SettingsSection` take `footerClassName`. Their `className` props now say which element they land on.

## 0.40.0

### Minor Changes

- c9b0ddb: LineChart, AreaChart, BarChart, DonutChart, BarList and Sparkline take `locale` for the language of their default number format (and DonutChart's percentages), such as `"de"` for "12.500". It defaults to the browser's language as before and is ignored when you pass `formatValue`.

## 0.39.0

### Minor Changes

- 32eb09b: Shortcut hints can use your users' key names outside Apple devices: `CommandMenu` and `ShortcutHelp` take `keyNames`, and `formatShortcut(shortcut, keyNames)` takes it as a second argument, such as `{ ctrl: "Strg", shift: "Umschalt" }`. The defaults stay "Ctrl", "Alt" and "Shift", and `ShortcutKeyNames` is exported.

## 0.38.1

### Patch Changes

- ecc4e5c: FlowView's `labels` is a plain `Partial<FlowViewLabels>` like every other component; `FlowViewLabels.status` is now a partial record, so you give only the status names you change or add. Code that passed labels before still type-checks.

## 0.38.0

### Minor Changes

- 8dbdea9: CommandMenu takes `open` / `defaultOpen` / `onOpenChange` (from CommandPalette in `@99mini/interactions`), so a second search button or your own shortcut can open it.

### Patch Changes

- Updated dependencies [8dbdea9]
  - @99mini/interactions@0.9.0

## 0.37.1

### Patch Changes

- 9cd67fc: Meter's default text groups digits ("12,500 of 50,000") like the charts and BarList do, in place of "12500 of 50000". Pass `formatValue` to format the numbers yourself.

## 0.37.0

### Minor Changes

- e2326a9: DataTable takes `locale` for the language of its text sort order, such as `"sv"` where Ä comes after Z. It defaults to the browser's language, as before.

## 0.36.0

### Minor Changes

- 44bab30: ActionMenu takes `open` / `defaultOpen` / `onOpenChange`, like Panel and ShortcutHelp, so another button or a shortcut can open it. Every way it opens or closes reports through `onOpenChange`.
- ede7501: Calendar takes `headingLevel` (2 by default) for its month heading, like the other components with headings; the agenda's date headings sit one level below.

## 0.35.0

### Minor Changes

- ab84de4: Item types are named after their component like the rest (`ActionMenuItem`, `BarListItem`): `ActivityFeedItem`, `BreadcrumbsItem` and `DescriptionListItem`. The old `ActivityItem`, `BreadcrumbItem` and `DescriptionItem` still work as deprecated aliases; they will be removed in 1.0.

## 0.34.0

### Minor Changes

- e33b75f: `headingLevel` takes 2 to 6 on Panel, SettingsSection and ActivityFeed (1 to 6 on PageHeader), like EmptyState, so nested sections never skip a level. MetricCard and ChartFrame read "Loading…" while loading, the same text as DataTable and ActivityFeed.

## 0.33.2

### Patch Changes

- 44b412d: Doc comments for the chart props, labels and items in `@99mini/admin-ui/charts` that had none, such as `ChartSeries`, `DonutSlice`, `BarListItem`, `ChartFrameLabels` and `SparklineSummary`.

## 0.33.1

### Patch Changes

- cb619d6: Doc comments for the AdminNav, AdminShell, ShortcutHelp, ActivityFeed, ConfirmDialog and Drawer props, labels and items that had none, including which element each `className` lands on and that `Drawer` and `ConfirmDialog` are always controlled.

## 0.33.0

### Minor Changes

- bd0c3f2: Calendar takes `onEventOpen` (like DataTable's `onRowOpen`) and `labels.empty` (like the other components) for the agenda view's empty message. The old `onEventClick` and `labels.noEvents` still work and are marked deprecated; they will be removed in 1.0.

## 0.32.1

### Patch Changes

- a54c3c8: Doc comments for the DataTable and FilterBar props, labels and types that had none, such as the `default*` and `on*Change` props, `DataTableColumn.id` and `cell`, and the date format of `DateRangeFilter.min`/`max` (`YYYY-MM-DD`).

## 0.32.0

### Minor Changes

- 3c8face: `DataTableColumnPicker` takes `hiddenColumns` / `onHiddenColumnsChange`, the names the table uses, and `ActionMenu` takes `panelClassName` like the other components with a popup. The old `hidden` / `onHiddenChange` and `menuClassName` still work and are marked deprecated; they will be removed in 1.0.

## 0.31.0

### Minor Changes

- b417553: Exports the types that props already used but you could not import: `CalendarView`, `CommandMenuLabels` and `CommandMatcher`, `DateRange` and `DateRangePreset` (FilterBar values and presets), and `CartesianChartProps` from `@99mini/admin-ui/charts`. `CommandMenu`'s `labels` and `match` and `Panel`'s `defaultOpen` (open by default) now have doc comments.

## 0.30.2

### Patch Changes

- c63258e: DataTable pinned columns scroll with the rest while together they would take more than half of the visible width, as on a phone, so the other columns no longer squeeze into a sliver between them. They pin again when the box is wide enough.

## 0.30.1

### Patch Changes

- 6346c6c: DataTable sorts only when `rows` or the sort changes, and reads each row's `sortValue` once per sort. With thousands of rows, selecting or expanding a row no longer sorts them all again. Pass a new `rows` array when the data changes.

## 0.30.0

### Minor Changes

- 0e8f846: DataTable columns can be resized: `resizableColumns` adds a handle to each header that you drag, or focus and move with the arrow keys (Shift for bigger steps). Double-click or Enter returns a column to its own width. `columnWidths` / `defaultColumnWidths` / `onColumnWidthsChange` hold the widths, columns take `resizable: false` and `minWidth`, and `labels.resizeColumn` names the handle.

## 0.29.0

### Minor Changes

- a3c3666: Add a number range filter to `FilterBar` (`type: "numberRange"`): "Min" and "Max" inputs, a `{ min?, max? }` value with open ends, and summaries such as "$50 – $200" or "≥ $50". `isFilterActive` and `sameFilters` understand it.

## 0.28.0

### Minor Changes

- f9a6372: Add `group` to `ActionMenu` items: a separator goes where the group changes, and the arrow keys skip it.

## 0.27.0

### Minor Changes

- ce8ef5e: Add `collapsible` to `Panel`: the title becomes a disclosure button that shows and hides the body, with `open` / `defaultOpen` / `onOpenChange`.

## 0.26.0

### Minor Changes

- e6342fb: Add `size` to `Drawer`: `"large"` makes it 720px wide (480px by default) for tables and wide forms.

## 0.25.0

### Minor Changes

- fbb514f: Add `loading` to `MetricCard`: a same-height placeholder in place of the value, with the delta and children hidden and the card marked busy, so an empty value is never read as a real one.

## 0.24.0

### Minor Changes

- 857ed38: Add `today` to `Calendar` to set the day marked as today (and where the Today button goes) instead of the browser's date.

## 0.23.0

### Minor Changes

- df16a10: Add `Person`, an avatar (photo, or initials when it is missing or fails) beside a name and an optional detail line, and `initials(name)`.

## 0.22.0

### Minor Changes

- be26acc: Add an agenda view to `Calendar` (`view="agenda"`): the shown month's days that have events, listed with date headings and their events in time order.

## 0.21.0

### Minor Changes

- 0b13bb2: Add expandable rows to `DataTable`: `renderExpanded(row)` adds a toggle before each row and shows the content in a full-width row under it, with `expanded` / `defaultExpanded` / `onExpandedChange`.

## 0.20.0

### Minor Changes

- b6f83e0: Add `density` to `DataTable`: `"compact"` tightens the rows for scanning many at once.

## 0.19.0

### Minor Changes

- 6c0c7bc: Add `CopyButton`, which copies a value to the clipboard and shows and announces "Copied" (or a failure) beside the button for a moment.

## 0.18.0

### Minor Changes

- 467d693: Add `BarList` to `@99mini/admin-ui/charts`: a ranked list of named values with a thin bar under each, for long names that do not fit a bar chart axis.

## 0.17.0

### Minor Changes

- d9063bb: Add `SavedViews`, filter presets as toggle buttons with counts and an optional "Save view" button, and `sameFilters` to find the view that matches the current `FilterBar` values.

## 0.16.0

### Minor Changes

- 876c788: Add `Meter`, a labelled bar for a value within a known range (a quota or a goal) with `role="meter"` and a readable value text; values past the range keep their text, and `tone` colors the bar with a status color.

## 0.15.0

### Minor Changes

- 0660fa3: Add `ShortcutHelp`, a dialog that lists keyboard shortcuts by group (opens with `?`). It takes the same commands as `CommandMenu` and shows each key for the device.

## 0.14.0

### Minor Changes

- 156cb37: Add a summary row to `DataTable`: a column's `summary(rows)` fills a footer cell from every row (not just the current page), the first column names the row ("Total", `labels.summary`), and the row stays at the bottom of a scrolling table.

## 0.13.0

### Minor Changes

- 7e71ec2: Add `ConfirmDialog`, an alert dialog that asks before an action that cannot be undone: focus starts on Cancel, it waits while `onConfirm`'s promise runs, and `confirmationText` can require typing a word first. The `Drawer` backdrop now darkens the page in dark mode instead of washing it out.

## 0.12.0

### Minor Changes

- cb1c0ff: Add `EmptyState` (title, description, next-step actions, decorative icon) for empty tables, lists and panels, and an `empty` prop on `ActivityFeed` to show it in place of the one-line message.

## 0.11.0

### Minor Changes

- e27efc6: Add `FormField` (label, hint and error wired to any control through a render function, with `aria-describedby`, `aria-invalid` and `required`) and `SettingsSection` (title and description beside the fields, stacking in narrow containers) for settings and edit forms.

## 0.10.1

### Patch Changes

- 6b31776: Opening a `DataTable` row by pressing it now moves focus to the row's open button, so closing a `Drawer` returns focus to the row instead of the page. `ActionMenu` lines up with the button's left edge in right-to-left text.

## 0.10.0

### Minor Changes

- b9b7a2a: Add `toCsv` and `downloadCsv` to export table rows as CSV from the same column definitions, and an optional `exportValue` on `DataTableColumn`. Cells are quoted per RFC 4180, and strings that would run as a spreadsheet formula get a leading `'`.

## 0.9.0

### Minor Changes

- 61900bb: `DataTable`: a rows-per-page choice and the shown range.

  - `pageSizeOptions` adds a "Rows per page" select below the table; changing it goes back to page 1. `pageSize` can now be controlled or set once with `defaultPageSize` (20), with `onPageSizeChange`.
  - The footer says which rows are shown, e.g. "Showing 1 to 20 of 139" (`labels.rangeStatus`), counting `rowCount` for server data.

## 0.8.0

### Minor Changes

- 5d06d2a: `LineChart` and `AreaChart`: `directLabels` names each series at its last value, beside the line.

  - The name is in the text color with a short mark in the series color; names that would collide are nudged apart and stay inside the plot.
  - Room for the names is kept on the right. Best for up to four series; the legend stays.

## 0.7.0

### Minor Changes

- cc3cbe8: `Calendar`: a week view and event times.

  - `view`: `"month"` (default) or `"week"`, with `defaultView` and `onViewChange`. The week view shows the selected date's week in one row with every event (no "N more"), titled with the week's range; prev / next move a week.
  - `views` lists the views offered in a switch above the grid; the switch shows when there are two or more. The default `["month"]` keeps existing calendars as they are.
  - Events take an optional `time` (`HH:MM`), shown before the title and used to order a day's events, all-day ones first.
  - New labels: `previousWeek`, `nextWeek`, `view`, `month`, `week`.

## 0.6.0

### Minor Changes

- 1a83749: Add `ActivityFeed`: what happened and when, newest first, grouped under day headings (Today, Yesterday, then dates).

  - Entries take `time` (ISO date-time, shown in a `<time datetime>`), `action`, and optionally `actor`, `tone` (dot color from the status colors) and `details`.
  - `now`, `locale` and `timeZone` decide "today" and the formats; a time that cannot be read is shown as written instead of breaking the list.
  - `hasMore` with `onLoadMore` adds a "Show more" button, busy while `loading`.

## 0.5.0

### Minor Changes

- d984a55: Add `ActionMenu`: a button that opens a menu of actions, such as a table row's "⋯".

  - Keyboard as in the menu button pattern: Enter, Space or ↓ opens on the first item (↑ on the last); ↑/↓, Home/End and typing a letter move; Enter runs an item; Esc closes and returns to the button.
  - The menu sits in the top layer, so a table's scroll box never clips it, and follows the button on scroll and resize.
  - Items take `disabled` and `tone: "danger"`.

## 0.4.0

### Minor Changes

- fd0b858: Open a record from a table and show it in a side panel.

  - `Drawer`: a side panel on the native modal `<dialog>`. Focus stays inside, Esc, the close button or a press on the backdrop closes it, the page behind is inert and stops scrolling, and focus returns to the control that opened it. `title`, `description`, `footer`, `side`; it slides in with a CSS transition (none with reduced motion).
  - `DescriptionList`: a record's fields as `dt` / `dd` pairs, in one or more `columns`.
  - `DataTable` `onRowOpen`: the first shown column's cell (or `openColumn`) becomes a button that opens the row, and a press elsewhere on the row opens it too, except on its controls or while selecting text. `currentRow` marks the open row with `aria-current`.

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
