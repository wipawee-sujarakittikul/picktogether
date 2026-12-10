---
paths:
  - 'AGENTS.md'
  - 'CLAUDE.md'
  - '.agents/**'
  - '.claude/**'
---

# Agent files

Every instruction lives once: `AGENTS.md`, `.agents/rules/`, `.agents/skills/`.
`CLAUDE.md` is the single line `@AGENTS.md`. `.claude/rules` and `.claude/skills` are symlinks to
the `.agents/` folders. A new rule gets a row in the `AGENTS.md` table.
