---
"@99mini/interactions": minor
---

`BottomSheet` takes `snap` / `defaultSnap` / `onSnapChange` with the index of the snap point it rests at, so a page can raise the sheet from outside or remember its height. `defaultSnap` replaces `initialSnap`, which still works, is marked deprecated and is removed in 1.0.
