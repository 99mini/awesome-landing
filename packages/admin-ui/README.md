# @99mini/admin-ui

Composable React primitives for admin and back-office dashboards ([#60](https://github.com/99mini/awesome-landing/issues/60)).

```sh
npm i @99mini/admin-ui @99mini/interactions motion
```

See every part working together in the [admin demo](https://99mini.github.io/awesome-landing/admin/) (sample data), or one by one in [Storybook](https://99mini.github.io/awesome-landing/storybook/?path=/story/admin-layout--dashboard-page).

Like `@99mini/interactions`, each component ships behavior and structure only. Defaults sit in `:where()` with system colors, so your classes always win. Data fetching and routing stay yours.

## Using the build

The build is plain JavaScript plus one CSS file, so you don't need vanilla-extract. Components from `@99mini/interactions` (Popover, Select, CommandPalette, DateRangePicker) are a dependency, so import both style sheets:

```ts
import "@99mini/interactions/style.css";
import "@99mini/admin-ui/style.css";
```

Both style sheets sit in `@layer awesome`, so your own CSS overrides them. With Tailwind v4, put them before the utilities:

```css
@import "tailwindcss";
@import "@99mini/interactions/style.css" layer(components);
@import "@99mini/admin-ui/style.css" layer(components);
```

Peer dependencies are `react` and `react-dom` 19 and `motion` (used by CommandPalette from interactions). Charts and flow diagrams have their own entry points, `@99mini/admin-ui/charts` and `@99mini/admin-ui/flow`, so importing from `@99mini/admin-ui` doesn't pull in their code.

## Deprecated names (removed in 1.0)

These still work in 0.x and show as deprecated in your editor. Switch to the new name before 1.0, which removes the old one.

| Component               | Old                                                 | New                                                                   |
| ----------------------- | --------------------------------------------------- | --------------------------------------------------------------------- |
| `DataTableColumnPicker` | `hidden`, `onHiddenChange`                          | `hiddenColumns`, `onHiddenColumnsChange` (the names `DataTable` uses) |
| `ActionMenu`            | `menuClassName`                                     | `panelClassName`                                                      |
| `Calendar`              | `onEventClick`                                      | `onEventOpen` (like `onRowOpen`)                                      |
| `Calendar`              | `labels.noEvents`                                   | `labels.empty`                                                        |
| Types                   | `ActivityItem`, `BreadcrumbItem`, `DescriptionItem` | `ActivityFeedItem`, `BreadcrumbsItem`, `DescriptionListItem`          |
| `CommandMenu`           | `shortcuts` (boolean)                               | `enableShortcuts` (`shortcuts` is the list `ShortcutHelp` takes)      |
| `DonutChart`            | `data`                                              | `items` (like `BarList`)                                              |
| `Person`                | `detail`                                            | `description` (like the other components)                             |
| `SavedViews`            | `current`, `onSelect`                               | `activeView`, `onViewSelect` (like `onNodeSelect`)                    |
| `FlowView`              | `selected`                                          | `selectedNode` (the pair of `onNodeSelect`)                           |

If you pass both, the new one is used. Two exceptions while both exist: `DataTableColumnPicker` calls both `onHiddenColumnsChange` and `onHiddenChange`, and `ActionMenu` adds both classes.

## DataTable

```tsx
import { DataTable, type DataTableColumn } from "@99mini/admin-ui";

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
- Pagination: `pageSize` (controlled) or `defaultPageSize` (20), `page` / `onPageChange`, from 1. Below the table: "Showing 1 to 20 of 139" and the page buttons, which hide when everything fits on one page. `pageSizeOptions={[10, 20, 50]}` adds a "Rows per page" choice (`onPageSizeChange`); changing it goes back to page 1.
- Selection: `selectable`, `selection` / `onSelectionChange`. Kept across sorting and pages; the header checkbox covers the current page.
- States: `loading`, `error`, `empty`.
- Server data: pass `rowCount` and the current page as `rows`. The table then neither sorts nor slices; fetch when `page` or `sort` changes (sorting goes back to page 1 in the same update).
- Bulk actions: `bulkActions={(selection, clear) => ...}` shows your buttons above the table with the count and a clear button while rows are selected.
- Hiding columns: pass `hiddenColumns`, and share the same state with `DataTableColumnPicker`'s `hiddenColumns` / `onHiddenColumnsChange` (a Popover checklist from `@99mini/interactions`; the old `hidden` / `onHiddenChange` still work until 1.0). `hideable: false` keeps a column always shown; the last shown column cannot be hidden.
- Pinned columns: `pin: "start" | "end"` keeps a column in view while the table scrolls sideways; pinned columns move to that edge, and the checkbox column pins with the start ones. When the table overflows its box and the pinned columns together would take more than half of the visible width (a phone, say), they scroll with the rest instead, and pin again once there is room.
- Sticky header: give `scrollerClassName` a `max-height`; the header row stays while the rows scroll.
- Summary row: give columns `summary={(rows) => ...}` to add a row under the table, computed from every row rather than the current page (with `rowCount`, from the current page, so return your server's total). The first column shows `labels.summary` ("Total") as the row header when it has no summary of its own. The row stays at the bottom of a scroll box with a `max-height`. Its cells paint `Canvas` to cover the rows under them; match your surface with `tfoot :is(th, td)`.
- Opening a row: `onRowOpen={(row) => ...}` turns the first shown column's cell (or `openColumn`) into a button, so a row opens with Tab and Enter; a press anywhere else on the row opens it too, except on its controls or while selecting text, and moves focus to that button so it comes back there when the drawer closes. `currentRow` marks the open row with `aria-current`. Pair it with `Drawer`.
- Expanding rows: `renderExpanded={(row) => ...}` adds a toggle button before each row (`aria-expanded`, "Show details for …" from `rowLabel`). An expanded row shows that content in a full-width row right under it. `expanded` / `defaultExpanded` / `onExpandedChange` hold the ids, kept across sorting and pages. The toggle never opens the row (`onRowOpen`), and it pins with the start columns.
- Density: `density="compact"` tightens the rows (4px instead of 10px above and below each cell) for scanning many at once; the header row keeps its size.
- `locale` sets the language of the text sort order, such as `"sv"` (Ä after Z) or `"ko"`; numbers inside text sort by value ("Item 2" before "Item 10"). Default: the browser's.
- Resizing columns: `resizableColumns` adds a handle at the end of each header. Drag it, or focus it and press ←/→ (16px, 64px with Shift); double-click or Enter returns the column to its own width. The handle is a focusable separator whose value is the column's current width. `columnWidths` / `defaultColumnWidths` / `onColumnWidthsChange` hold the widths in pixels by column id, so you can save them. A column with `resizable: false` keeps its own width; `minWidth` (48) is the narrowest a column goes. A resized column cuts off text that does not fit with an ellipsis. Style the handle with `[role="separator"]` inside the header.
- Every built-in text is in `labels`.
- Sort and selection by name: `sort` / `defaultSort` / `onSortChange` (null when sorting is turned off), `page` / `defaultPage` / `onPageChange` (from 1), `selection` / `defaultSelection` / `onSelectionChange`. `rowLabel(row)` names each row's checkbox ("Select …") and expand toggle; it defaults to the row id. The resize handles are named by `labels.resizeColumn`.
- `DataTableColumnPicker`: `trigger` replaces the button content, `labels.trigger` ("Columns") and `labels.panel` ("Show columns") are its text, and `className` lands on the button. Pass `columnOrder` / `onColumnOrderChange` (and the same `columnOrder` to the table) to give each column "Move up" and "Move down" buttons (`labels.moveUp` / `labels.moveDown`); focus stays on the moved column's button. Columns not in the list keep their own order after the listed ones, and pinned columns still go to their edge. `onReset` adds a "Reset columns" button (`labels.reset`) at the end of the panel; put back what you keep there (hidden columns, order, widths).

### CSV export

```tsx
import { downloadCsv, toCsv } from "@99mini/admin-ui";

<button onClick={() => downloadCsv("orders", toCsv(filteredRows, columns, { hiddenColumns }))}>
  Export CSV
</button>;
```

- `toCsv(rows, columns, options?)` reuses the table's column definitions. Each cell comes from `exportValue`, else `sortValue`; a column with neither (row actions) is left out. The header row uses the column titles (`title`, or a text `header`).
- Quotes cells that hold the separator, quotes or line breaks; lines end with CRLF. Dates become ISO strings, empty values empty cells.
- Strings a spreadsheet would run as a formula (starting with `=`, `+`, `-`, `@`, tab or CR) get a leading `'`. Numbers are written as they are.
- Options: `hiddenColumns` (pass the table's), `separator` (`,`).
- `downloadCsv(filename, csv)` saves it with a UTF-8 byte order mark so spreadsheet apps read non-Latin text correctly.

## ActionMenu

```tsx
import { ActionMenu } from "@99mini/admin-ui";

<ActionMenu
  label={`Actions for ${order.id}`}
  items={[
    { id: "view", label: "View details", onSelect: () => open(order) },
    { id: "refund", label: "Refund", tone: "danger", onSelect: () => refund(order) },
  ]}
/>;
```

- A menu button (`aria-haspopup="menu"`), such as a table row's "⋯". Enter, Space or ↓ opens it on the first item, ↑ on the last; inside, ↑/↓ (wrapping), Home/End and typing a letter move, Enter runs the item and Esc closes. Both return focus to the button; Tab or a press outside closes it.
- The menu sits in the top layer (native `popover`), so a table's scroll box never clips it. It lines up with the button's end edge (the left edge in right-to-left text) below it and moves above when there is no room, following scroll and resize.
- `label` names the button and the menu; `trigger` changes the button content (default "⋯"). Items take `disabled` (focusable, does nothing) and `tone: "danger"` (set as `data-tone`). Give items a `group` to put a separator (`<hr>`) where the group changes, for example to set dangerous actions apart; the arrow keys skip it.
- In a `DataTable` with `onRowOpen`, pressing the menu button does not open the row.
- `panelClassName` styles the menu that opens (the old `menuClassName` still works until 1.0); `className` lands on the button.
- `open` / `defaultOpen` / `onOpenChange` open it from code, such as another button or a shortcut; focus still moves to the first item.

## Drawer and DescriptionList

```tsx
import { DataTable, DescriptionList, Drawer } from "@99mini/admin-ui";

<DataTable {...table} onRowOpen={(order) => setOpen(order)} currentRow={open?.id} />
<Drawer
  open={open !== null}
  onOpenChange={(next) => !next && setOpen(null)}
  title={open?.id}
  footer={<button type="button">Refund</button>}
>
  <DescriptionList
    columns={2}
    items={[
      { term: "Customer", details: open?.customer },
      { term: "Total", details: money(open?.total) },
    ]}
  />
</Drawer>;
```

- `Drawer` is a side panel on the native modal `<dialog>`: focus stays inside, Esc and the close button close it, so does a press on the backdrop, the page behind is inert and stops scrolling, and focus returns to the control that opened it. `title` names the dialog; `description`, `footer` and `side` (`end` or `start`) are optional. `size="large"` makes it 720px wide instead of 480px, for tables or two-column forms; either way it stays 32px narrower than the screen. It slides in with a CSS transition and appears at once with reduced motion.
- Keep the last opened record in its own state while `open` goes false, so the panel keeps its content as it slides away.
- `DescriptionList` shows fields as `dt` / `dd` pairs; `columns` sets how many side by side.
- `labels.close` names the close button. `DescriptionList` takes `columns` (1 by default) and items of `{ term, details }`.

## ConfirmDialog

```tsx
import { ConfirmDialog } from "@99mini/admin-ui";

<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="Refund 3 orders?"
  tone="danger"
  labels={{ confirm: "Refund $360.00" }}
  onConfirm={() => api.refund(ids)}
>
  <p>Customers get $360.00 back. This cannot be undone.</p>
</ConfirmDialog>;
```

- A native modal `<dialog>` with `role="alertdialog"`, named by `title` and described by `children`. Focus starts on Cancel, Esc cancels, and pressing the backdrop does nothing. It opens over a `Drawer` too.
- `onConfirm` may return a promise: the dialog stays open and busy ("Working…", `aria-busy`) until it settles. It closes when the promise resolves and stays open when it rejects, so show the error in `children`.
- `confirmationText="DELETE"` adds an input; the confirm button turns on only when that exact text is typed.
- `tone="danger"` sets `data-tone` on the confirm button for your styling. Built-in text is in `labels` (`confirm`, `cancel`, `working`, `typeToConfirm`).

## CopyButton

```tsx
import { CopyButton } from "@99mini/admin-ui";

<CopyButton value={order.id} label="Copy order ID">
  Copy
</CopyButton>;
```

- Writes `value` with the Clipboard API. "Copied" (or "Couldn't copy") shows beside the button for `resetAfter` ms (2000) in an `<output>` (a status region), so it is seen and heard. The button keeps its name and width.
- `label` is the button's name. With `children` (a short word or an icon) it becomes the `aria-label`, so keep the visible word inside it ("Copy" in "Copy order ID").
- `onCopy(value)` runs after a successful copy. Built-in text is in `labels` (`copied`, `failed`).

## FilterBar

```tsx
import { FilterBar, type FilterDefinition, type FilterValues } from "@99mini/admin-ui";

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
- Number range: `{ type: "numberRange", id, label, min?, max?, step?, formatValue? }` shows "Min" and "Max" number inputs in a Popover. The value is `{ min?, max? }` (numbers, and 0 counts); leave one empty for an open end. Buttons and chips read "$50 – $200", "≥ $50" or "≤ $200" with `formatValue`.
- Active select, date and number filters show as chips with a remove button, and "Clear filters" turns every filter off. Filter buttons summarize their value too.
- Wrapped in a `<search>` landmark named by `label`. Extra controls (such as `DataTableColumnPicker`) go in `children`.
- Every built-in text is in `labels`.
- `defaultValues` starts the bar uncontrolled when you don't pass `values`. Date ranges take `min` / `max` as `YYYY-MM-DD`. The number range's text is `labels.minimum` / `labels.maximum` (the inputs) and `labels.atLeast` / `labels.atMost` (the one-sided summaries).

### SavedViews

```tsx
import { SavedViews, sameFilters } from "@99mini/admin-ui";

const current = views.find((v) => sameFilters(v.values, filters))?.id ?? null;

<SavedViews
  label="Order views"
  views={views.map((v) => ({ id: v.id, label: v.label, count: countFor(v.values) }))}
  activeView={current}
  onViewSelect={(id) => setFilters(views.find((v) => v.id === id)!.values)}
  onSave={saveCurrentFilters}
/>;
```

- A named group of toggle buttons (`aria-pressed`) to put above a `FilterBar`. The view matching the current filters is pressed; pass `activeView={null}` when none matches.
- `count` shows after the name and is part of the button's name ("Needs action 25"); `formatCount` formats it.
- `onSave` adds a "Save view" button while the filters match no view. Asking for a name and storing the view is up to you.
- `sameFilters(a, b)` compares two `FilterValues`: inactive filters are ignored, lists compare in any order, and text ignores surrounding spaces.
- The buttons wrap onto more lines instead of scrolling sideways.

## Layout

```tsx
import {
  AdminNav,
  AdminShell,
  Breadcrumbs,
  DashboardGrid,
  DashboardGridItem,
  MetricCard,
  PageHeader,
  Panel,
} from "@99mini/admin-ui";

<AdminShell
  brand={<strong>Storefront</strong>}
  header={<AccountMenu />}
  sidebar={<AdminNav label="Main" sections={sections} current="overview" onNavigate={go} />}
>
  <PageHeader
    title="Overview"
    breadcrumbs={<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Overview" }]} />}
    actions={<button type="button">Export</button>}
  />
  <DashboardGrid>
    <MetricCard
      label="Revenue"
      value="$2,280"
      delta={{ value: "40%", trend: "up" }}
      comparison="vs last week"
    />
    <DashboardGridItem span={4}>
      <Panel title="Recent orders">{/* DataTable */}</Panel>
    </DashboardGridItem>
  </DashboardGrid>
</AdminShell>;
```

- `AdminShell`: header, sidebar and `<main>`, with a skip link. From 960px wide the sidebar stays beside the page (`--admin-sidebar-width`, 240px) and sticks while it scrolls. Narrower, it folds behind a menu button (`menuOpen` / `onMenuOpenChange`) and closes on Esc or when a link in it is followed.
- `AdminNav`: sections of links with `aria-current="page"` on `current`. Links work as plain links; call `event.preventDefault()` in `onNavigate` to use your router.
- `Breadcrumbs`: the last item is the current page.
- `PageHeader`: title (`h1` by default), description, breadcrumbs and actions.
- `Panel`: a `<section>` named by its title, with actions. Give a table inside it a different `label` from the panel title, so the two regions have different names. `collapsible` turns the title into a disclosure button (`aria-expanded`) that shows and hides the body; the description and actions stay. `open` / `defaultOpen` (true) / `onOpenChange` control it.
- `MetricCard`: label, value and a delta. The delta has `data-trend` and `data-sentiment` for coloring (set `sentiment` where less is better), and says its direction in words for screen readers. While the number is on its way, `loading` shows a placeholder of the same height in place of the value, hides the delta and `children`, marks the card `aria-busy` and reads "Loading…" (`labels.loading`). The placeholder pulses slowly and stops with reduced motion.
- `DashboardGrid`: `columns` (4) on wide containers, 2 from 560px, 1 below. It follows its own width, not the viewport. `DashboardGridItem` takes `span` / `rowSpan`; a span never grows past the columns the grid has at that width.
- `AdminShell`: `defaultMenuOpen` starts the narrow-screen menu uncontrolled; `labels.skipToContent` and `labels.menu` are its text. `AdminNav` items take an `icon` (decorative, hidden from screen readers) and a `badge` such as a count (read with the link). `Breadcrumbs` takes `onNavigate(item, event)` like `AdminNav`, and `label` (default "Breadcrumb"). `Panel` takes `headingLevel` (2).
- `collapsible` adds a "Collapse sidebar" button at the end of the sidebar that narrows it to a rail of icons on wide screens (`sidebarCollapsed` / `defaultSidebarCollapsed` / `onSidebarCollapsedChange`; width `--admin-sidebar-collapsed-width`, 64px). Link names, section titles and badges are hidden on screen only, so screen readers still hear them; give every `AdminNav` item an `icon`, or it shows its first letter. Pointing at a collapsed link or reaching it with the keyboard shows its name in a bubble beside the rail. Narrow screens keep the menu button.

## FormField and SettingsSection

```tsx
import { FormField, SettingsSection } from "@99mini/admin-ui";

<form onSubmit={save} noValidate>
  <SettingsSection
    title="Store"
    description="Shown on receipts and in emails to customers."
    footer={<button type="submit">Save changes</button>}
  >
    <FormField label="Store name" required error={errors.name}>
      {(control) => <input {...control} value={name} onChange={onName} />}
    </FormField>
    <FormField label="Currency" hint="Used for new orders.">
      {(control) => <select {...control}>...</select>}
    </FormField>
  </SettingsSection>
</form>;
```

- `FormField` renders the label, `hint` and `error`; its child is a function that gets `control` (`id`, `aria-describedby`, `aria-invalid`, `required`) to spread onto any input, so the hint and the error are read with it.
  - The error shows with an icon in the status color (`--status-danger`), and its text keeps the text color.
  - A required field gets a decorative `*` and a hidden "(required)" (`labels.required`).
  - Native inputs inside an invalid field get a danger border by default. If you style your inputs with a class, add your own `[aria-invalid="true"]` rule, because the default sits in `:where()`.
- `SettingsSection` is a named `<section>`. Title and description sit beside the fields when the section is at least 640px wide (a container query, so it works inside any layout) and above them when narrower. `footer` holds the actions, at the end of the fields. Use `headingLevel` (2 by default) to fit it under the page heading.

## EmptyState

```tsx
import { DataTable, EmptyState } from "@99mini/admin-ui";

<DataTable
  // ...
  empty={
    <EmptyState
      title="No orders match these filters"
      description="Clear the filters to see all orders."
      actions={<button onClick={clearFilters}>Clear filters</button>}
    />
  }
/>;
```

- `title`, `description`, `actions` (the next step), and a decorative `icon` (hidden from assistive technology).
- `headingLevel` (3 by default): pick the one that fits under the surrounding heading.
- Structure only: centered, inherits the text color; the description is the text color at 72%, readable on any background.
- Goes into `DataTable`'s and `ActivityFeed`'s `empty`, or any panel.

## Meter

```tsx
import { Meter } from "@99mini/admin-ui";

<Meter
  label="December revenue goal"
  value={13_200}
  max={15_000}
  formatValue={(v) => money.format(v)}
  description="88% of the goal, $1,800 to go."
/>;
```

- A labelled bar with `role="meter"`, `aria-valuenow` / `aria-valuemin` / `aria-valuemax` and `aria-valuetext` ("42 of 100" by default, digits grouped like "1,500"; change it with `formatValue` or `valueText`). The same text shows beside the label and is read once.
- Values outside `min`–`max` fill the bar to its end, while the text keeps the real value (a goal passed at 132%).
- The bar is `--meter-color` (the text color by default). `tone="success" | "warning" | "danger"` uses the status colors; say what it means in `description` too, so it is not told by color alone.
- The fill grows from the start edge, from the right in right-to-left text.

## Person

```tsx
import { Person } from "@99mini/admin-ui";

<Person name="Grace Kim" description="grace@example.com" src={photoUrl} />;
```

- An avatar beside the name and an optional `description` line (an email or a role). The avatar shows the photo (`src`), or initials when there is none or it fails to load ("Grace Kim" → "GK", from the first two words). `initials(name)` is exported too.
- The avatar is decorative (`aria-hidden`), and the name is read as text. Initials sit on a tint of the text color, the same for everyone, so people are never told apart by color.
- `size` sets the avatar in px (32). Long names and details are cut with an ellipsis and kept in `title`, so a table row keeps one line.

## StatusBadge

```tsx
import { StatusBadge } from "@99mini/admin-ui";

<StatusBadge tone="success">Paid</StatusBadge>;
```

- `tone`: `neutral` (default), `info`, `success`, `warning`, `danger`. Each tone has its own icon shape (circle, i, check, triangle, octagon), so the state never depends on color alone. The icon is decorative; the text is what is read.
- Colors are the fixed status steps (`--status-success` `#0ca30c`, `--status-warning` `#fab219`, `--status-danger` `#d03b3b`), separate from the chart palette and the same in both themes. Override them on `:root` or any ancestor. The text stays in the text color.
- `icon` replaces the tone's icon, or `icon={false}` leaves it out.

## ActivityFeed

```tsx
import { ActivityFeed } from "@99mini/admin-ui";

<ActivityFeed
  items={[
    {
      id: "1",
      time: "2026-12-28T16:20:00Z",
      actor: "Grace",
      action: "refunded ORD-2041",
      tone: "danger",
    },
  ]}
  hasMore={cursor !== null}
  onLoadMore={loadOlder}
/>;
```

- What happened and when, newest first, grouped under day headings: Today, Yesterday, then dates. Each entry has an ordered-list item and a `<time datetime>` with the time of day.
- `items`: `time` (ISO date-time), `action`, and optionally `actor` (bold, before the action), `tone` (dot color from the status colors) and `details` (a second line).
- `now`, `locale` and `timeZone` decide "today" and the formats; pass them for stable output (tests, server rendering). A time that cannot be read is shown as written, in a group without a heading.
- `hasMore` with `onLoadMore` adds a "Show more" button; `loading` turns it into a busy "Loading…". `headingLevel` (3) and every built-in text (`labels`) can change.
- `empty` (or `labels.empty`) is shown when there are no items, such as an `EmptyState`.

## CommandMenu

```tsx
import { CommandMenu, navigationCommands, type AdminCommand } from "@99mini/admin-ui";

const commands: AdminCommand[] = [
  {
    id: "export",
    label: "Export orders",
    group: "Actions",
    shortcut: "mod+shift+e",
    perform: exportOrders,
  },
  { id: "orders", label: "Open orders", group: "Actions", shortcut: "g o", href: "/orders" },
  ...navigationCommands(sections), // the AdminNav sections
];

<CommandMenu
  commands={commands}
  trigger="Search"
  onNavigate={navigate}
  storageKey="admin:recent"
/>;
```

- Built on `CommandPalette` from `@99mini/interactions`: ⌘K / Ctrl+K opens it, typing filters, Enter runs.
- A command runs `perform`, or goes to `href` through `onNavigate` (a full page load without it). `children` makes a submenu.
- `shortcut` runs a command with the menu closed and is shown next to it: `mod+shift+e` (`mod` is ⌘ on Apple devices, Ctrl elsewhere), `g o` for a sequence, `?`. Shortcuts without `mod` or `alt` stay quiet while typing in a field; letter keys also match by position, so they work with other keyboard layouts. `useShortcuts` and `formatShortcut` are exported for shortcuts outside the menu. Outside Apple devices the modifier keys read "Ctrl", "Alt" and "Shift"; pass `keyNames` (to `CommandMenu`, `ShortcutHelp` or `formatShortcut(shortcut, keyNames)`) to write them as your users' keyboards do, such as `{ ctrl: "Strg", shift: "Umschalt" }`.
- Recently run commands come first while the query is empty: `recent` / `onRecentChange`, or `storageKey` to keep them in localStorage.
- `navigationCommands(sections)` turns the `AdminNav` sections into commands, grouped by section.
- `hotkey`: `"global"` (default, ⌘K / Ctrl+K anywhere), `"focus"` (only while the button has focus) or `false`. `enableShortcuts={false}` turns the commands' own shortcuts off. `onRun(command)` is called for every command run. `recentLimit` (5) caps the recent list, `defaultRecent` starts it uncontrolled, and command `keywords` match too. `match` replaces the matching, and `label` (default "Commands") names the palette.
- `open` / `defaultOpen` / `onOpenChange` open it from code, such as a second search button; it opens with an empty query and the input focused.

### ShortcutHelp

```tsx
import { ShortcutHelp } from "@99mini/admin-ui";

<ShortcutHelp shortcuts={[...commands, { label: "Open the command menu", shortcut: "mod+k" }]} />;
```

- Lists every item that has a `shortcut` in a modal `<dialog>`, grouped by `group` in the order they first appear (items without one go under "General"). Pass the same `AdminCommand[]` as `CommandMenu`; submenu commands are listed under their parent's group.
- Keys are shown for the device with `formatShortcut` (⌘ on Apple, Ctrl elsewhere), each in a `<kbd>`.
- `hotkey` opens it from anywhere except while typing (`?` by default). Set it to `false` when a command with the `?` shortcut already opens it, so the key is not bound twice. `open` / `defaultOpen` / `onOpenChange` open it from a button too.
- Esc, the Close button or the backdrop closes it, and focus goes back where it was. Built-in text is in `labels`.

## Calendar

```tsx
import { Calendar, type CalendarEvent } from "@99mini/admin-ui";

const events: CalendarEvent[] = [
  { id: "release", title: "Release", date: "2026-11-04", tone: "launch" },
  { id: "offsite", title: "Team offsite", date: "2026-11-11", end: "2026-11-13" },
];

<Calendar
  label="Team calendar"
  events={events}
  value={day}
  onValueChange={setDay}
  onEventClick={open}
/>;
```

- A month grid (always six weeks, so its height does not jump) with prev / next / today buttons. `month` / `onMonthChange` control the shown month.
- Selecting: click, or Enter / Space. Arrow keys move by day and week, Page Up / Page Down by month (with Shift, by year), Home / End to the start and end of the week. Only one day is a Tab stop; the events of that day follow it.
- Events: `date` and an optional inclusive `end`; an event over several days shows on each day, with `data-starts` / `data-ends`. `tone` becomes `data-tone` for coloring. An optional `time` (`HH:MM`) shows before the title and orders a day's events, untimed (all-day) ones first. Past `maxEventsPerDay` (3) a day in the month view says how many more. `onEventClick` makes events buttons; `renderEvent` replaces their content.
- Week view: `view="week"` (or `defaultView`, `onViewChange`) shows the selected date's week in one row with every event, titled with the week's range; prev / next move a week. List `views={["month", "week"]}` to show a switch above the grid. The keys stay the same; ↑/↓ change the week.
- Agenda view: `view="agenda"` lists only the days of the shown month that have events, each with a date heading (and "Today") and its events in time order, so long titles fit on a phone. Events over several days show on each day. Prev / next move a month, `onEventClick` and `renderEvent` work as in the grid, and `labels.noEvents` shows for an empty month. Add `"agenda"` to `views` to offer it in the switch.
- Today: `today="2026-12-28"` sets the day marked as today, where the Today button goes and the first month shown. It defaults to the browser's date; pass it for sample data, server rendering or another time zone.
- `weekStartsOn`, `locale` (month and weekday names), `isDateDisabled`.
- Dates are `YYYY-MM-DD` strings throughout. Recurrence and time zones stay with you: pass each occurrence as an event, on the day it falls in your users' time zone.
- `defaultMonth` and `defaultValue` start the calendar uncontrolled. `weekStartsOn` is 0 (Sunday) by default; pass 1 for Monday. `headingLevel` (2) sets the month heading; the agenda's date headings sit one level below. When the calendar itself is 560px wide or less (a container query, so a narrow card counts too), the month view shows each event as a dot; the agenda view or your own day panel shows the details.

## Charts (`@99mini/admin-ui/charts`)

A separate entry, so the base `@99mini/admin-ui` import never pulls chart code in. Plain SVG, no chart library.

```tsx
import { ChartFrame, LineChart } from "@99mini/admin-ui/charts";

<ChartFrame
  title="Orders and refunds"
  description="Per day"
  state={rows.length ? undefined : "empty"}
>
  <LineChart
    label="Orders and refunds per day"
    rows={rows}
    x={(d) => d.day}
    xLabel="Day"
    series={[
      { id: "orders", label: "Orders", value: (d) => d.orders },
      { id: "refunds", label: "Refunds", value: (d) => d.refunds },
    ]}
  />
</ChartFrame>;
```

- `LineChart`, `AreaChart` (tinted, not stacked) and `BarChart` (grouped) share one model: `rows`, an `x` label per row and up to 8 `series` with a `value` per row (`null` leaves a gap). One value axis from 0 with round ticks (`domain` to change it), `formatValue` for the axis, tooltip and table.
- `DonutChart`: parts of one whole, with a legend and an optional `center` (such as the total).
- Reading values: hover, or focus the chart and use ←/→ (Home / End, Esc to leave). The tooltip is a live region, so screen readers hear what it shows. Every chart also renders its numbers as a hidden table named by `label`.
- Legend: shown for two or more series (a single series is named by the title). `ChartLegend` is exported for custom layouts.
- Direct labels: `directLabels` on `LineChart` / `AreaChart` names each series at its last value, beside the line, in the text color with a short mark in the series color. Names that would collide are nudged apart. Best for up to four series; the legend stays.
- `ChartFrame`: a titled `<figure>` with `loading`, `empty` and `error` states that keep the chart's height.
- `Sparkline`: a small trend line without axes, for a metric card (put it in `MetricCard`'s children) or a table cell. `values` in order (`null` leaves a gap), `height` (32), `area` to tint under the line. It is a picture: screen readers hear the `label` and a summary computed from the values ("From 3 to 12. Lowest 3, highest 12."), formatted with `formatValue`. Color with `--sparkline-color` (defaults to `--chart-1`).

  ```tsx
  <MetricCard label="Revenue" value="$12,000">
    <Sparkline label="Revenue, last 14 days" values={daily} area />
  </MetricCard>
  ```

- Colors: series take `--chart-1` … `--chart-8` in order, a categorical palette checked for color-vision deficiency, with separate steps for light and dark. Override the variables, or pass `color` per series. Series keep their slot by position, so give a series the same index (or `color`) when a filter hides others.
- Line, area and bar charts take `height` (240), `legend` to force the legend on or off, and `xLabel` (default "Category") for the first column of the data table. `ChartFrame` keeps `height` (240) while it shows a `state` message (`"loading"`, `"empty"` or `"error"`). `state` is one value rather than separate `loading` / `error` props like `DataTable` has, because the frame shows one message at a time, and `actions` sit next to its title.
- `DonutChart` takes its slices as `items` (`{ id, label, value }`, like `BarList`), `size` (180) and `thickness` (28) in px, `formatValue`, and `labels.name` / `labels.value` / `labels.share` for its data table. `ChartLegend` takes items of `{ id, label, color }`.
- Every chart (and `BarList`, `Sparkline`) groups digits by default; `locale` sets the language of that default format and of `DonutChart`'s percentages, such as `"de"` for "12.500" and "83,3 %". It is ignored when you pass `formatValue`.

### BarList

```tsx
import { BarList } from "@99mini/admin-ui/charts";

<BarList
  label="Top customers by revenue"
  items={[
    { id: "grace", label: "Grace Kim", value: 1840 },
    { id: "linus", label: "Linus Oh", value: 1380 },
  ]}
  formatValue={(v) => money.format(v)}
/>;
```

- A ranked list (`<ol>`, named by `label`) for comparing named values when the names are long: each row shows its name and value as text, with a thin bar under them. The bars are hidden from screen readers because the text already says it.
- Items keep the order you give, so sort them yourself. A full bar is `max`, or the largest value by default. Values past it fill the bar, and negative values leave it empty; the text always shows the real value.
- The bar color is `--bar-list-color` (default `--chart-1`). There is no legend for a single series. `empty` is shown when there are no items.

## Flow (`@99mini/admin-ui/flow`)

A read-only view of a process, such as an approval flow or a pipeline. A separate entry, plain SVG and HTML, no graph library.

```tsx
import { FlowView, type FlowEdge, type FlowNode } from "@99mini/admin-ui/flow";

const nodes: FlowNode[] = [
  { id: "submit", label: "Request submitted", status: "done" },
  { id: "review", label: "Finance review", description: "Over $10,000", status: "active" },
  { id: "order", label: "Purchase order", status: "pending" },
];
const edges: FlowEdge[] = [
  { from: "submit", to: "review" },
  { from: "review", to: "order" },
  { from: "review", to: "submit", label: "changes" },
];

<FlowView label="Purchase approval" nodes={nodes} edges={edges} />;
```

- Laid out for you in steps (each node one step after its furthest predecessor), `horizontal` or `vertical`. An edge that loops back is routed around the nodes instead of pushing them along.
- Status: `done`, `active`, `pending`, `blocked`, `skipped` or your own string (named in `labels.status`). It is shown as text and as `data-status`; edges carry the status of the node they leave, and paths not yet taken are dashed, so nothing rests on color.
- Every node also says, for screen readers, which nodes it leads to, and nodes are read in flow order.
- `onNodeSelect` makes nodes buttons (`selectedNode` marks one): Tab reaches one node, arrow keys follow the edges along the flow and move between the nodes of one step across it, Home / End jump to the ends.
- A flow wider than its box scrolls, and can then be reached with Tab and scrolled with the keyboard.
- No editing (dragging nodes, drawing edges). For an editor, wrap a graph library in your app.
- `renderNode(node, status)` replaces a node's content; `nodeWidth` (176) and `nodeHeight` (64) size the boxes, and `direction` is `"horizontal"` by default. Edges take an optional `label`. Screen readers hear `labels.leadsTo` ("Leads to …") and `labels.end` ("End of flow").
