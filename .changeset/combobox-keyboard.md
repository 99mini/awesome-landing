---
"@99mini/interactions": minor
---

`Combobox` keeps focus in its input and gets the keys of a WAI-ARIA combobox, plus custom filtering, a single-value display and groups.

- Focus stays in `Combobox.Input`. ↑/↓ move the active option (`aria-activedescendant`, styled through `[data-active]`), wrapping at the ends and skipping disabled ones; Home/End jump to the first or last option once one is active; Enter chooses it (without submitting a surrounding form); Esc clears the query. Typing points at the first matching option, so Enter picks the top result. Before, ↓ moved focus into the list and you could not keep typing. Options are no longer in the tab order.
- `filter` on `Combobox.Root` replaces the default case-insensitive "label contains query" match (exported as `containsFilter`), for example to match Hangul initial consonants. New type `ComboboxFilterOption`.
- `Combobox.Value` shows the chosen value (or the chosen values joined by commas), with `placeholder` and `renderValue`.
- `Combobox.Group` and `Select.Group` put options under a heading. A `Combobox.Group` hides itself while the query leaves none of its options visible. New types `ComboboxGroupProps`, `ComboboxValueProps`, `SelectGroupProps`.
- `Popover`: Esc in a `Combobox.Input` that holds a query clears the query first; the next Esc closes the popover.
