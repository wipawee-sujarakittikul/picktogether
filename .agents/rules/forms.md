---
paths:
  - '**/*.tsx'
---

# Forms

- Text forms use `react-hook-form` with `zodResolver`; every `useForm` sets `mode: 'onChange'`.
- Build schemas with the `t` function so messages are translated.
- Lay out with `Field`, `FieldLabel`, `FieldError` from `@/shared/components/ui`.
- Vote inputs are native radios/checkboxes inside a `label` so keyboard and screen readers work.
- The server validates again; client validation is not the trust boundary.
