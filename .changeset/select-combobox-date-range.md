---
"@99mini/interactions": minor
---

New composable primitives. Each is made of parts you put together yourself (`Root` plus parts), and leaves the popover to you so it can sit inline or inside `Popover`.

- `Select` (`Select.Root`, `Select.Option`): a single-choice listbox. Controlled (`value` / `onValueChange`) or uncontrolled (`defaultValue`), with ↑/↓, Home and End.
- `Combobox` (`Combobox.Root`, `Input`, `Content`, `Option`, `Values`): a searchable listbox. `multiple` turns it into a multi-select, and `Combobox.Values` lists the chosen values as removable buttons.
- `DateRangePicker` (`DateRangePicker.Root`, `Fields`, `Presets`, `Summary`): start and end dates on native date inputs, plus preset ranges.
