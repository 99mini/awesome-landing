---
"@99mini/interactions": patch
---

Keyboard and screen reader fixes for `Select` and `Combobox`.

- `Select`: Tab now reaches the list when nothing is chosen yet (it lands on the first enabled option). Before, every option was out of the tab order.
- `Combobox`: the search input is named by `label`, the root and `Combobox.Values` are announced as groups, and ↑ on the first option goes back to the input.
