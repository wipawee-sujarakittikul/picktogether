---
paths:
  - '**/*.tsx'
---

# data-testid

Pattern: `<feature>-<description>-<role>[-<variant>][-<index>]`, kebab-case. `<feature>` is the
feature folder name; shared components use `app`.

Required on every heading, input, interactive control, component root and repeated list item.
Pass it from the call site; never write it into `ui/`.
