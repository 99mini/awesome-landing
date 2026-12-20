---
"@99mini/interactions": minor
---

`Select`, `Combobox` and `DateRangePicker` work inside forms.

- `Select.Root` and `Combobox.Root` take `name` (the chosen values are submitted with the form; a multiple `Combobox` submits one entry per value) and `disabled`.
- `DateRangePicker.Fields` takes `startName` and `endName`, and `DateRangePicker.Root` takes `disabled` (turns off the fields and the presets).
- `Combobox.Root` takes `labels` (`selectedValues`, `remove`) for the text `Combobox.Values` used to hard-code. New type `ComboboxLabels`.
