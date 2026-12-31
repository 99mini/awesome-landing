---
"@99mini/interactions": minor
---

CommandPalette takes `open` / `defaultOpen` / `onOpenChange`, so another button or your own shortcut can open it. Opened from outside, it still starts with an empty query and the input focused, and closing by running a command reports `onOpenChange(false)` once.
