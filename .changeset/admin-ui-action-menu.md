---
"@99mini/admin-ui": minor
---

Add `ActionMenu`: a button that opens a menu of actions, such as a table row's "⋯".

- Keyboard as in the menu button pattern: Enter, Space or ↓ opens on the first item (↑ on the last); ↑/↓, Home/End and typing a letter move; Enter runs an item; Esc closes and returns to the button.
- The menu sits in the top layer, so a table's scroll box never clips it, and follows the button on scroll and resize.
- Items take `disabled` and `tone: "danger"`.
