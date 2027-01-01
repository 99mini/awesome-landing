---
"@99mini/interactions": minor
---

`DateRangePicker.Fields` and `DateRangePicker.Summary` take their text as `labels` like the other components: `labels={{ start, end }}` and `labels={{ empty }}`, with the new `DateRangePickerFieldsLabels` and `DateRangePickerSummaryLabels` types. `startLabel`, `endLabel` and `emptyLabel` still work, are marked deprecated and are removed in 1.0.
