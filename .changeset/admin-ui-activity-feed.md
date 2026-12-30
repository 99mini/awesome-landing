---
"@99mini/admin-ui": minor
---

Add `ActivityFeed`: what happened and when, newest first, grouped under day headings (Today, Yesterday, then dates).

- Entries take `time` (ISO date-time, shown in a `<time datetime>`), `action`, and optionally `actor`, `tone` (dot color from the status colors) and `details`.
- `now`, `locale` and `timeZone` decide "today" and the formats; a time that cannot be read is shown as written instead of breaking the list.
- `hasMore` with `onLoadMore` adds a "Show more" button, busy while `loading`.
