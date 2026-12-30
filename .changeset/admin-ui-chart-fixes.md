---
"@99mini/admin-ui": patch
---

Charts: fix two layout and theming bugs.

- Charts now shrink with their container. The drawn SVG used to hold the grid column at its old width, so a chart that had been wide stayed wide (and overflowed) after the window or container narrowed.
- The `--chart-1` … `--chart-8` palette is now set on the document root, so overriding it on `:root` or any ancestor works as documented. It used to be set on each chart, which hid an ancestor's values.
