---
"@99mini/admin-ui": major
---

1.0: removes the names 0.x marked deprecated. Switch to the new names (they all work in 0.47) before upgrading; the README's "Migrating from 0.x" table lists them.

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
