---
"@99mini/interactions": minor
---

Interactions follow an in-app "reduce motion" setting, not only the OS one.

- Every interaction now also reduces motion inside `<MotionConfig reducedMotion="always">`. Before, only the OS setting (`prefers-reduced-motion`) was read, so a setting in your app had no effect (for example on `Popover`).
- `MotionProvider` takes `reducedMotion` (`"user"` or `"always"`) as a shortcut for that. New type `MotionProviderProps`.
- `Marquee` and the `ToastStack` loading spinner, which animate with CSS, stop as well.
