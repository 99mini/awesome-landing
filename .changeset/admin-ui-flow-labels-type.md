---
"@99mini/admin-ui": patch
---

FlowView's `labels` is a plain `Partial<FlowViewLabels>` like every other component; `FlowViewLabels.status` is now a partial record, so you give only the status names you change or add. Code that passed labels before still type-checks.
