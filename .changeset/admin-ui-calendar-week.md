---
"@99mini/admin-ui": minor
---

`Calendar`: a week view and event times.

- `view`: `"month"` (default) or `"week"`, with `defaultView` and `onViewChange`. The week view shows the selected date's week in one row with every event (no "N more"), titled with the week's range; prev / next move a week.
- `views` lists the views offered in a switch above the grid; the switch shows when there are two or more. The default `["month"]` keeps existing calendars as they are.
- Events take an optional `time` (`HH:MM`), shown before the title and used to order a day's events, all-day ones first.
- New labels: `previousWeek`, `nextWeek`, `view`, `month`, `week`.
