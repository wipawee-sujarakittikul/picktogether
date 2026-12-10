# Architecture

```
src/
├── app/            # main.tsx (providers), App.tsx (route -> page), globals.css
├── features/
│   └── <feature>/  # no index.ts here; import a sub-folder barrel
│       ├── pages/ components/ hooks/ services/ types/ utils/
└── shared/         # imported by features, never imports one
    ├── components/ (ui/ is vendored shadcn)
    ├── constants/ enums/ hooks/ layouts/ lib/ providers/ types/ utils/
```

- Create a sub-folder only when its first file exists.
- A feature never imports another feature. `shared/` never imports `features/`.
- `App.tsx` imports only `pages/` from a feature.
- Every sub-folder has an `index.ts` barrel. Import the shortest barrel path.
- Only same-directory `./` imports; everything else uses `@/`. `../` is a lint error.
- One component per PascalCase folder and file, arrow function, default-exported. The folder
  `index.ts` passes it through; the barrel names it once. Never `export *` over components.
- Non-component files are kebab-case with a role suffix and use named exports.
- Pages call hooks; hooks call services; components render props and emit callbacks.
- Routes are members of `Route` in `shared/enums/route.enum.ts`. Build links with `generatePath`
  (hash routing). No literal paths in `href`.
