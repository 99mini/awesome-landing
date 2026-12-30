---
"@99mini/admin-ui": minor
---

Add `ConfirmDialog`, an alert dialog that asks before an action that cannot be undone: focus starts on Cancel, it waits while `onConfirm`'s promise runs, and `confirmationText` can require typing a word first. The `Drawer` backdrop now darkens the page in dark mode instead of washing it out.
