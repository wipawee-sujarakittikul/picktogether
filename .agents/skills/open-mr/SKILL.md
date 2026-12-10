---
name: open-mr
description: '`Target Branch (default: dev)` Open a GitLab Merge Request with a formatted title (ticket number + commit summary), structured description, and auto-assigned to the current user. Use when the user wants to create an MR, open a merge request, or push changes to review.'
---

# Open GitLab Merge Request

Create a well-formatted GitLab MR using `glab`, with a title derived from the branch's ticket number and a summary of all commits, plus a structured description template.

> **Check the remote first.** This skill is written for GitLab (`glab`). When
> `git remote get-url origin` points at GitHub, use `gh pr create`
> instead, mapping each `glab mr create` flag to its `gh` equivalent (`--base`, `--title`, `--body`,
> `--reviewer`, `--label`, `--assignee @me`). Squash and delete-branch are set on merge
> (`gh pr merge --squash --delete-branch`), not on create.

## MR Title Format

```
<Type>: [CP-XXXX] <summary of all commits in the MR>
```

If no ticket number is found in the branch name, omit the `[CP-XXXX]` prefix entirely:

```
<Type>: <summary of all commits in the MR>
```

**Type** follows the same PascalCase rules as the commit skill:

| Type       | When to use                                                 |
| ---------- | ----------------------------------------------------------- |
| `Feat`     | New feature or capability added                             |
| `Fix`      | Bug fix or correction                                       |
| `Refactor` | Code restructured without behavior change                   |
| `Style`    | Formatting, whitespace, linting — no logic change           |
| `Docs`     | Documentation only changes                                  |
| `Test`     | Adding or updating tests                                    |
| `Perf`     | Performance improvement                                     |
| `Chore`    | Build process, tooling, dependencies, config — no prod code |

**Examples:**

```
Feat: [CP-123] add job post bookmark and application summary pages
Fix: [CP-456] resolve null pointer in payment service and update error handling
Refactor: [CP-789] extract validation logic and improve form schema hooks
Chore: update component naming convention docs
```

## Instructions

### Step 1 — Determine Target Branch

**If the user provided a target branch as an argument**, use it directly.

**If no target branch was provided**, ask the user using `AskUserQuestion` with exactly these two options — do NOT add "(Recommended)" or any recommendation wording:

- Option 1 label: `dev` — description: `Use dev as the target branch`
- Option 2 label: `Other` — description: `Specify a different target branch`

If the user selects `dev`, use `dev`. If they select `Other` or type a custom branch name via the "Type something" fallback, use that instead.

### Step 2 — Read MR Settings from settings.local.json

Read `.claude/settings.local.json` and check for the `mr` key. The expected shape is:

```json
{
  "mr": {
    "reviewers": ["reviewer.username", "someone.else"],
    "labels": ["Base", "Refactor"]
  }
}
```

**Reviewer resolution (supports only 1 reviewer):**

- If `mr.reviewers` is missing or empty → no reviewer (skip `--reviewer`)
- If `mr.reviewers` has exactly 1 entry → use it directly, no prompt needed
- If `mr.reviewers` has 2+ entries → ask the user using `AskUserQuestion` to pick ONE (single select):
  - Each option label = the username, description = empty
  - Do NOT add a "None" option — the auto-added "Other" fallback lets the user leave it blank to skip
  - If the user leaves it blank or submits empty input via "Other", skip `--reviewer`
  - Use the selected username as the reviewer

**Label resolution:**

- `"Ready for review"` is ALWAYS included — it is the mandatory default label
- If `mr.labels` is missing or empty → use only `"Ready for review"`, no prompt needed
- If `mr.labels` has 1+ entries → ask the user using `AskUserQuestion` to pick ZERO or MORE additional labels (multiple select):
  - Show up to **4 labels** as checkbox options (hard limit of `AskUserQuestion`)
  - If `mr.labels` has more than 4 entries, show only the first 4 as options AND list all remaining label names in the question text so the user can type any unlisted one via the auto-added "Type something" field
  - Example question text when 5+ labels: `Which additional labels? (Ready for review always included) — unlisted: SQ2, TERRA-SQ3, Refactor`
  - If the user types a value via "Type something", accept it as an additional label (no validation needed)
  - The final label list = `["Ready for review", ...selectedLabels, ...typedLabels]`

### Step 3 — Gather Branch & Commit Context

Run the following in parallel (using the target branch from Step 1):

1. `git branch --show-current` — get current branch name
2. `git log --oneline origin/{target-branch}..HEAD` — see all commits in this branch vs the target
3. `git diff origin/{target-branch}...HEAD --stat` — overview of changed files
4. `git diff origin/{target-branch}...HEAD` — full diff to understand what changed (use this to write the Summary)
5. `glab auth status` — confirm glab is authenticated and get current user info

### Step 4 — Push Latest Commits ⚠️ REQUIRED BEFORE CREATING MR

> **This step MUST be completed before Step 9. Skipping it means the MR will be created without the latest commits — a common mistake that requires force-closing and re-opening the MR.**

Check whether there are local commits not yet on the remote:

```bash
git status -sb
```

- If the output shows `ahead` (e.g. `## feat/cp-123...origin/feat/cp-123 [ahead 1]`) **or** there is no upstream at all (no `origin/...` shown) → push now:

```bash
git push -u origin {current-branch}
```

- If the branch is already up to date with the remote (no `ahead`), skip the push and proceed.

If the push fails (e.g. non-fast-forward), report the error and stop — do not force push.

### Step 5 — Extract Ticket Number

Parse the current branch name for the ticket number pattern `cp-\d+`:

- Branch `cp-123-add-bookmark-feature` → `[CP-123]`
- Branch `feature/cp-456-fix-auth` → `[CP-456]`
- Branch `cp-789` → `[CP-789]`

**If no match found**, omit the ticket number from the title entirely (no `[CP-XXX]` placeholder)

### Step 6 — Draft the MR Title

1. Review all commit messages from Step 1 (`git log --oneline`)
2. Synthesize a single concise title that captures the **overall purpose** of all commits (not just the latest)
3. Determine the dominant `Type` across all commits (if 60%+ are `Feat` commits → use `Feat`)
4. Keep the title under 72 characters (excluding the `[CP-XXX] ` prefix)
5. Use imperative mood: "add", "fix", "update" — NOT "added", "fixes"

### Step 7 — Get Current User for Assignee

Run:

```bash
glab api user | jq -r '.username'
```

This returns the GitLab username of the authenticated user — use this as the assignee.

### Step 8 — Draft the Description Sections

> **Language rule:** All drafted content must be written in **English** — even though section headers and template comments contain Thai text. Do not translate or replace the Thai headers/comments; only fill in the actual content in English.

Using the diff from Step 3, draft content for three sections:

**`## 📌 Summary`** — one-line description + type/jira line:

```markdown
## 📌 Summary

<!-- อธิบายสั้น ๆ ว่า MR นี้ทำอะไร -->

- **Type:** {dominant type from commits e.g. Feature / Bugfix / Refactor}
- **Jira:** {if ticket number found: [CP-XXX](https://your-org.atlassian.net/browse/CP-XXX) — if no ticket number found: `N/A`}
```

**`## 🎯 Objective`** — 1–2 sentences explaining _why_ this MR exists (what problem it solves or what goal it achieves):

```markdown
## 🎯 Objective (ทำเพื่ออะไร / แก้ปัญหาอะไร)

{concise explanation of the purpose}
```

**`## 🔧 Changes`** — bullet-point list of what changed:

- Focus on **what changed**, not how
- Group related changes into logical bullets
- Keep each bullet under 100 characters
- 3–6 bullets is ideal; use judgment based on scope

```markdown
## 🔧 Changes (รายละเอียดสิ่งที่แก้ไข)

- bullet 1
- bullet 2
```

### Step 9 — Create the MR

Use `glab mr create` with:

- `--title` — the formatted title from Step 5
- `--target-branch` — the target branch from Step 1
- `--assignee` — the username from Step 6
- `--reviewer` — the selected reviewer from Step 2 (omit flag entirely if no reviewer was selected)
- `--label` — comma-separated list of all labels from Step 2 (always includes `"Ready for review"`)
- `--squash-before-merge` — enable squash on merge by default
- `--remove-source-branch` — enable delete source branch after merge
- `--description` — fill `## 📌 Summary`, `## 🎯 Objective`, and `## 🔧 Changes` with content from Step 7; keep the remaining template sections (`## ⚠️ Env`, `## 🧪 Test Evidence`, `## ✅ Pre-merge Checklist`) intact with their original placeholder text for the user to fill manually
- `--no-editor` — skip opening an editor

```bash
glab mr create \
  --title "Type: [CP-XXX] summary" \
  --target-branch "dev" \
  --assignee "username" \
  --reviewer "review.username" \
  --label "Ready for review,Base" \
  --squash-before-merge \
  --remove-source-branch \
  --no-editor \
  --description "$(cat <<'EOF'
## 📌 Summary

<!-- อธิบายสั้น ๆ ว่า MR นี้ทำอะไร -->

- **Type:** Feature / Bugfix / Refactor / Hotfix
- **Jira:** [CP-XXX](https://your-org.atlassian.net/browse/CP-XXX)

---

## 🎯 Objective (ทำเพื่ออะไร / แก้ปัญหาอะไร)

{objective text}

---

## 🔧 Changes (รายละเอียดสิ่งที่แก้ไข)

<!-- รายละเอียดสิ่งที่แก้ไข -->

- bullet 1
- bullet 2

## ⚠️ Env

<!-- ถ้าไม่มีให้ใส่ "N/A" -->

- [ ] มี env ใหม่ — ต้องเพิ่มใน Vault ด้วย
- [ ] N/A

---

## 🧪 Test Evidence (Required)

> **Dev ต้องแนบหลักฐานการทดสอบก่อนขอ review**
> MR ที่ไม่มี test evidence จะไม่ให้ merge

### Manual Test

<!-- แนบ screenshot แสดงว่าฟีเจอร์ทำงานได้จริงบน local/dev -->
<!-- ถ้าเป็น API ให้แนบ Postman/curl response -->

| Test Case | ผลลัพธ์ | Screenshot |
| --------- | ------- | ---------- |
|           | ✅ / ❌ |            |

---

## ✅ Pre-merge Checklist

<!-- Dev ต้อง check ทุกข้อก่อนขอ review -->

- [ ] ทดสอบบน local แล้ว ทำงานได้ปกติ
- [ ] แนบ test evidence ครบแล้ว
- [ ] Self-review code แล้ว (ดู diff ตัวเองก่อน)

EOF
)"
```

### Step 10 — Verify & Report

After creation, show the user:

- The MR URL
- The title used
- The target branch
- The assignee
- The reviewer (if one was assigned)
- The labels applied

## Edge Cases

- **Branch already has an open MR:** `glab mr create` will error. Inform the user and suggest using `glab mr view` to find the existing MR.
- **glab not authenticated:** Tell the user to run `glab auth login` first.
- **No commits ahead of target:** Warn the user before creating — an empty MR likely has no commits yet.
- **Push fails:** If `git push` is rejected (non-fast-forward or other error), report it and stop — do not force push.
