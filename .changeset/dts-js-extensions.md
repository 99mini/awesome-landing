---
"@99mini/interactions": patch
---

Relative imports inside the type declarations now end in `.js`, so projects using `moduleResolution: "node16"` or `"nodenext"` resolve the component types instead of falling back to `any`.
