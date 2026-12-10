---
paths:
  - 'src/app/globals.css'
---

# Theme

- Light values in `:root`, dark values in `.dark`; `next-themes` toggles the class. Add both.
- `@theme inline` exposes each variable as a Tailwind colour.
- Brand: deep teal primary, mint secondary, terracotta highlight, warm white background.
- Category accent is `--cat`, set by `data-category`; use `text-cat`, `bg-cat/15`.
- Visual reference: the GroupGrub prototype (rounded cards, large bold headings, step indicator,
  bottom tab bar). Check contrast in both themes.
