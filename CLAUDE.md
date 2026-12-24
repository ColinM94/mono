# CLAUDE.md

Personal pnpm monorepo of Vite + React 19 + TypeScript apps. Each app has its own `CLAUDE.md` with what is specific to it; this file holds what they share.

## Layout

- `apps/` — `avalon`, `bullet-journal`, `drunk`, `hearth`, `my-website`. All but `hearth` are hosted on Firebase (`firebase.json` in the app folder); `hearth` runs only on the local network.
- `packages/` — shared code, imported as `@mono/<name>`:
  - `@mono/shared` — `utils` (`classes()` and friends), `constants`, `types`
  - `@mono/firebase` — `initialiseFirebase`, plus `auth`, `firestore` and `storage` helpers. Apps don't import `firebase/*` directly; add a helper here instead.
  - `@mono/ui` — shared React components and `global.css`
  - `@mono/zustand` — Zustand utilities
- `configs/` — `vite.config.ts` and `tsconfig.app.json` that every app extends. They define the path aliases (`components/...`, `services/...`, etc.). Env var types live in the root `global.d.ts`.
- `pnpm-workspace.yaml` — the dependency `catalog`. Add shared dependencies there and reference them as `catalog:` in a package's `package.json`.

## Commands

Run from the root:

- `pnpm <app>: <script>` — run a script in one package, e.g. `pnpm hearth: dev` (aliases in the root `package.json`)
- `pnpm typecheck` — `tsc --noEmit` in every package
- `pnpm lint` — `oxlint --fix` (`oxlint.config.ts`)
- `pnpm format` — oxfmt (`oxfmt.config.ts`: single quotes, print width 100)

After edits, type-check and lint the package you changed.

## Conventions

These hold in every app unless its own `CLAUDE.md` says otherwise.

- React via namespace: `React.useState`, never named imports from `'react'`.
- JSX attributes end with `style`, then `className`. Combine class names with `classes()` from `@mono/shared/utils`.
- Styles are CSS Modules: a component folder holds the component and its `styles.module.css`. New code uses plain CSS, no Sass (`avalon` and `drunk` still use Sass modules). Theme values live in the app's `src/styles/theme.css`.
- Always use native CSS nesting (`&`): states (`&:hover`, `&[aria-expanded='true']`), modifier classes (`&.live`), pseudo-elements and descendant selectors go inside the rule they belong to, never as separate flat selectors like `.dot.live` or `.card .title`.
- camelCase files and folders, PascalCase components and types. Descriptive names, no abbreviations.
