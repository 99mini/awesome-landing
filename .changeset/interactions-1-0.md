---
"@99mini/interactions": major
---

1.0: removes the names 0.x marked deprecated. Switch to the new names (they all work in the last 0.x release) before upgrading; the README's "Migrating from 0.x" table lists them.

- `PhotoViewer`: `onActiveChange` → `onActiveIdChange`
- `DateRangePicker.Fields`: `startLabel` / `endLabel` → `labels={{ start, end }}`
- `DateRangePicker.Summary`: `emptyLabel` → `labels={{ empty }}`
- `BottomSheet`: `initialSnap` → `defaultSnap`
- `CompareSlider`: `initial` → `defaultValue`
- Types: `TabItem` → `TabsItem`, `SegmentedOption` → `SegmentedControlOption`

No behavior, style or CSS variable changes.
