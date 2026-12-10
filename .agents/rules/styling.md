---
paths:
  - '**/*.tsx'
---

# Styling

- Tailwind utilities in `className`. Shared recipes are `@utility` blocks in `globals.css`
  (`card-surface`, `lift`, `choice`).
- Colours only through tokens (`bg-primary`, `text-muted-foreground`). No hex or `rgb()` in TSX.
- No inline `style`, except motion values passed to `motion.*` elements.
- Conditional classes use `data-*` / `aria-*` variants or `cn` from the `cn` package.
- No new `.css` files.
