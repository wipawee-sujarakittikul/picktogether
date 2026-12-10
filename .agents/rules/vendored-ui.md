---
paths:
  - 'src/shared/components/ui/**'
  - 'components.json'
---

# Vendored shadcn

`src/shared/components/ui/` is re-pulled by `shadcn add`, ESLint-ignored, and imported through
its `index.ts` barrel. Add an `export * from './<file>'` line after adding a component.

Restyle through `globals.css` variables first. Local edits that `shadcn add` undoes:

- `button.tsx`: `default` is 48px, `lg` 56px, `icon` 44px, larger radii.
- `input.tsx`, `select.tsx`: 48px tall, `rounded-xl`.
- `"use client"` directives removed.

Answer no if `shadcn add` offers to overwrite these.
