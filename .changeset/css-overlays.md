---
"@99mini/interactions": minor
---

Popover and Tooltip open and close with CSS transitions instead of Motion, so an app that uses them (with Select, Combobox or DateRangePicker) no longer bundles Motion's animation engine: Select + Popover goes from about 11.5 kB to 3 kB gzipped. The panels now expose `data-state="open" | "closed"` and `data-side` for styling, and the exit transition is visible (it used to be hidden while closing).
