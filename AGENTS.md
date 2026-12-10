# AGENTS.md

Instructions for every AI coding agent. This file is the single source: `CLAUDE.md` only imports
it, and `.claude/` only links back to `.agents/`.

## Project Overview

PickTogether: a no-login, multilingual group decision app. React single-page frontend in `src/`,
dependency-free Node HTTP server and JSON storage in `server.js`.

**Stack:** Vite · React 19 · TypeScript 5 (strict) · Tailwind CSS v4 · shadcn/ui (`radix-nova`) ·
lucide-react · motion · next-themes · react-hook-form + zod · sonner

## Commands

```bash
npm run dev          # Vite on :5173 (proxies /api) + server on :3000
npm run build        # type-check, then build into dist/
npm start            # serve dist/ and the API
npm test             # build, then the API end-to-end test
npm run lint
npm run format
npm run type-check

npx shadcn@latest add <component>   # add a UI primitive
```

## Rules — read before you edit

Conventions live in `.agents/rules/`. Read every rule whose row matches the file you touch.

| When you touch                                       | Read                                                                                                                                                                                                                                                 |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| any file                                             | [`architecture`](.agents/rules/architecture.md), [`naming`](.agents/rules/naming.md)                                                                                                                                                                 |
| `**/*.tsx`                                           | [`components`](.agents/rules/components.md), [`forms`](.agents/rules/forms.md), [`responsive`](.agents/rules/responsive.md), [`styling`](.agents/rules/styling.md), [`testid`](.agents/rules/testid.md), [`typography`](.agents/rules/typography.md) |
| `src/app/globals.css`                                | [`theme`](.agents/rules/theme.md), [`typography`](.agents/rules/typography.md)                                                                                                                                                                       |
| `index.html`                                         | [`seo`](.agents/rules/seo.md)                                                                                                                                                                                                                        |
| `src/shared/components/ui/**`, `components.json`     | [`vendored-ui`](.agents/rules/vendored-ui.md)                                                                                                                                                                                                        |
| `AGENTS.md`, `CLAUDE.md`, `.agents/**`, `.claude/**` | [`harnesses`](.agents/rules/harnesses.md)                                                                                                                                                                                                            |

## Skills

| Skill     | Does                                                  | File                              |
| --------- | ----------------------------------------------------- | --------------------------------- |
| `commit`  | Stage and commit as `<Type>: <message>`               | `.agents/skills/commit/SKILL.md`  |
| `open-mr` | Open a merge request / pull request with the template | `.agents/skills/open-mr/SKILL.md` |

## Critical Rules

1. **Comments are forbidden.** Add none unless the user asks for one in that message.
2. **No emoji** in UI or copy. Icons come from `lucide-react`.
3. **shadcn/ui first.** Never hand-write a primitive the registry provides.
4. **No hardcoded colours.** Values live in `globals.css`; components use the utilities.
5. **All UI text** comes from `src/shared/constants/locales/{en,th}.json`.
6. **Light and dark** both work for every change; so does a 320px screen.
7. **Motion** respects reduced motion (`MotionConfig reducedMotion="user"` and the CSS media query).
8. **TypeScript:** no `any`, `as unknown as`, `@ts-ignore`.
9. **Feature-first:** `app/` → `features/` → `shared/`, never the other way.
10. **`data-testid`** on every heading, input, control, component root and list item.

## Formatting

Prettier: no semicolons, single quotes, trailing commas, 100 columns.

## Before handing off

`npm run lint`, `npm run format` and `npm test` must pass.
