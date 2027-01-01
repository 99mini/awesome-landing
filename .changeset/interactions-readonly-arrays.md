---
"@99mini/interactions": patch
---

Array props accept readonly arrays: `ToastStack`'s `toasts`, `Combobox`'s `value` / `defaultValue` (with `multiple`) and `Command`'s `keywords`. Arrays built with `as const` or typed `readonly` no longer need a copy.
