---
paths:
  - '**/*.tsx'
  - 'src/app/globals.css'
---

# Typography

- Text renders through `Typography` with an explicit `variant`; `as` follows document structure.
  Text inside a primitive (button label, badge, field label) inherits the primitive's type.
- Roles: `display`, `h1`, `h2`, `h3`, `body-l`, `body-m`, `body-s`, `caption`. Each is a
  `type-*` utility in `globals.css`; responsive sizing lives there, not at the call site.
- Weights: `regular`, `semibold`, `bold`.
- Fonts: Manrope (Latin) and IBM Plex Sans Thai.
