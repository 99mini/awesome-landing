---
"@99mini/admin-ui": minor
---

Shortcut hints can use your users' key names outside Apple devices: `CommandMenu` and `ShortcutHelp` take `keyNames`, and `formatShortcut(shortcut, keyNames)` takes it as a second argument, such as `{ ctrl: "Strg", shift: "Umschalt" }`. The defaults stay "Ctrl", "Alt" and "Shift", and `ShortcutKeyNames` is exported.
