---
"@99mini/admin-ui": minor
---

Add `StatusBadge`: a state shown as an icon and words, e.g. "Paid" or "Failed".

- `tone`: `neutral`, `info`, `success`, `warning` or `danger`. Each tone has its own icon shape, so the state never depends on color alone; the text carries the meaning.
- Colors are the fixed status steps as `--status-*` custom properties on the document root, separate from the chart palette; override them on `:root` or any ancestor.
- `icon` replaces the icon, or `false` leaves it out.
