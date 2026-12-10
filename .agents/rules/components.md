---
paths:
  - '**/*.tsx'
---

# Components

- One component per folder: folder name = file name = barrel name.
- Export `{ComponentName}Props` with the component; props are explicit and typed.
- Presentational components take data and callbacks.
- No business logic inside JSX.
- Prefer a primitive's `variant` / `size` before adding classes.
- Prop order: `key`/`ref`, `id`/`data-testid`/`className`, data, config, content, handlers last.
- Lint errors: `max-depth: 2`, `no-nested-ternary`, `consistent-type-imports`.
- Icon-only controls need `aria-label`; decorative icons need `aria-hidden`.
