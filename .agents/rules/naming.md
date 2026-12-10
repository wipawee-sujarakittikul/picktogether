# Naming Conventions

One operation vocabulary travels across every layer, so `useGetArticleList` →
`getArticleList` → `handleGetArticleList` are visibly the same operation.

**Closed operation set:** `Get`, `Create`, `Update`, `Delete`, `List`.

| Category                      | Pattern                                                    | Example                             |
| ----------------------------- | ---------------------------------------------------------- | ----------------------------------- |
| Data-fetching / mutation hook | `use{Operation}{Entity}`                                   | `useGetArticleList`                 |
| Client service function       | `{operation}{Entity}`, camelCase                           | `getArticleList`                    |
| Server handler                | `handle{Operation}{Entity}`                                | `handleGetArticleList`              |
| Data-access function          | data verbs, not transport verbs                            | `findArticles`, `insertArticle`     |
| Transform function            | `transform{Source}To{Target}`                              | `transformArticleResponseToArticle` |
| Boolean                       | `is` / `has` / `can` / `should` prefix                     | `isPublished`, `canEdit`            |
| Callback prop vs. handler     | external `on{Event}`, internal `handle{Event}`             | `onSubmit` / `handleSubmit`         |
| Component                     | `{Entity}{Qualifier}{Kind}`                                | `ArticleEditForm`                   |
| Props type                    | `{ComponentName}Props`                                     | `ArticleEditFormProps`              |
| Request / Response type       | `{Operation}{Entity}Request` / `Response`                  | `CreateArticleRequest`              |
| Enum                          | type PascalCase, members SCREAMING_SNAKE_CASE              | `ArticleStatus.PUBLISHED`           |
| Constant                      | SCREAMING_SNAKE_CASE                                       | `MAX_UPLOAD_SIZE_MB`                |
| Analytics event               | `noun_verb`, snake_case                                    | `article_published`                 |
| Component file                | PascalCase, matches the default export                     | `ArticleEditForm.tsx`               |
| Component side file           | `{Component}.{role}.ts` — `style` / `variant` / `context`  | `Chip.variant.ts`                   |
| Hook file                     | camelCase, matches the hook                                | `useGetArticleList.ts`              |
| Non-component file            | kebab-case + role suffix: `{name}.{role}.ts`               | `article.service.ts`                |
| Role suffix (closed set)      | `service`, `transform`, `util`, `constant`, `enum`, `type` | `route.enum.ts`, `token.util.ts`    |
| Route                         | `Route` enum member, SCREAMING_SNAKE_CASE                  | `Route.ARTICLE_DETAIL`              |
| Test file                     | `{subject}.test.ts(x)`, colocated                          | `ArticleEditForm.test.tsx`          |

## Placeholder terms

| Term            | Meaning                                                                                                                                            |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operation       | CRUD verb from the closed set above                                                                                                                |
| Entity          | Domain object: `Article`, `User`, `Token`                                                                                                          |
| Qualifier       | Variant modifier (`Edit`, `Create`, `Summary`) — omitted when only one variant exists                                                              |
| Kind            | UI role from a closed set: `Form`, `Card`, `Modal`, `Page`, `Layout`, `Provider`, `List`, `Item`, `Table` — never `Wrapper`, `Container`, or `Box` |
| Source / Target | In transforms: the wire shape converted from, and the UI shape converted to                                                                        |

## Hard rules

- **Entity-first.** `ArticleEditForm` is correct; `EditArticleForm` is not.
- **No structural-only names** — a component named `Wrapper` is a missing domain concept.
- **No magic values.** Enums, constants, routes and error codes each have one home file and
  one casing convention.
- **No invented abbreviations** (`article`, not `art`). Established ones are fine: `id`,
  `url`, `api`.
- **Response types mirror the wire shape exactly** — never reshaped "for convenience". That is
  the transform's job.

## Where this repo deviates, and why

Two component names use a `Kind` outside the closed set, because the closed set has no term
for them and the alternative would be a structural-only name:

| Component                | Kind used    | Why                                                                                                                                           |
| ------------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `DesignSystemSidebar`    | `Sidebar`    | A named navigation region, not a `Wrapper`. `List` would describe the `<ul>` inside it but not the brand header or theme toggle it also owns. |
| `DesignSystemPageHeader` | `PageHeader` | The title + description block every section page shares.                                                                                      |

Raise these with the standard's owner rather than copying the pattern for a new component —
if a third one appears, the closed set probably needs extending.

The token files carry names verbatim from the Figma export, including its typos
(`defautBackground`, `defultBorder`, `brandTeriary`). Those are data, not code identifiers;
they are fixed in Figma, not renamed here.
