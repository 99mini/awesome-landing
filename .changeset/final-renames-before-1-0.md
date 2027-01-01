---
"@99mini/admin-ui": minor
---

New names for the last props decided before 1.0; the old ones still work, are marked deprecated and are removed in 1.0:

- `CommandMenu`: `enableShortcuts` replaces the boolean `shortcuts`, which is the name of `ShortcutHelp`'s list.
- `DonutChart`: `items` replaces `data`, like `BarList`.
- `Person`: `description` replaces `detail`, like the other components.
- `SavedViews`: `activeView` and `onViewSelect` replace `current` and `onSelect`.
- `FlowView`: `selectedNode` replaces `selected`, the pair of `onNodeSelect`.

`ChartFrame` keeps `state`: the frame shows one message at a time, so one value rules out impossible combinations.
