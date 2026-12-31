---
"@99mini/admin-ui": minor
---

LineChart, AreaChart, BarChart, DonutChart, BarList and Sparkline take `locale` for the language of their default number format (and DonutChart's percentages), such as `"de"` for "12.500". It defaults to the browser's language as before and is ignored when you pass `formatValue`.
