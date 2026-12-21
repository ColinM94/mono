# CLAUDE.md

Personal bullet journal: a Vite + React 19 + TypeScript PWA backed by Firebase (Auth + Firestore), hosted on Firebase Hosting. Single user per account; no backend of its own. Part of the personal pnpm monorepo (`apps/bullet-journal`).

## Commands

Run from the monorepo root with the `bullet-journal:` alias (e.g. `pnpm bullet-journal: build`), or from this folder directly:

- `pnpm dev` — Vite dev server (needs `.env`, copy from `.env.example`)
- `pnpm exec tsc --noEmit -p .` — type-check (run after edits)
- `pnpm lint` — `oxlint --fix` (root `oxlint.config.ts`)
- `pnpm build` — type-check + production build (PWA service worker included)
- `pnpm deploy` — build, then `firebase deploy` (hosting + Firestore rules)

Formatting is oxfmt from the root config (single quotes, print width 100).

## Structure

- Vite and TS config extend the shared `configs/vite.config.ts` and `configs/tsconfig.app.json`, which define the path aliases (`components/...`, `services/...`, etc.). Env var types live in the root `global.d.ts`.
- `src/main.tsx` — calls `initialiseFirebase` from `@mono/firebase` with the offline cache on
- `src/app.tsx` — auth gate: `LoginPage` when signed out, otherwise `HomePage` (empty for now)
- `src/pages/<name>/`, `src/components/<name>/` — component + `styles.module.css`
- `src/services/` — app-level data and auth access (`auth.ts`), built on `@mono/firebase/firestore` and `@mono/firebase/auth`. Don't import `firebase/*` directly; add a helper to `packages/firebase` instead.
- `src/stores/` — Zustand stores
- `src/constants/` (and `src/types/`, `src/utils/` when needed)

## Data

- No app data yet. When adding some: use top-level Firestore collections, not data nested under `users/{uid}`. Every document gets a `userId` (the owner's auth uid); the rules check it, and every query must filter `userId == uid` or Firestore rejects it.
- `firestore.rules` denies everything until a collection has its own `match` block with the owner checks.
- `@mono/firebase`'s `addDocument` omits `createdAt`/`updatedAt` from data, so store your own timestamp field for ordering.
- Firestore's persistent local cache is on, so writes need not be awaited in the UI: they apply locally at once and sync later.

## Conventions

- React via namespace: `React.useState`, never named imports from `'react'`.
- JSX attributes end with `style`, then `className`. Combine class names with `classes()` from `@mono/shared/utils`.
- Plain CSS Modules with native nesting (`&`), no flat descendant chains, no Sass. Theme values live in `src/styles/theme.css`.
- `div`, `main`, `header`, `nav`, `form` and `section` are flex columns by default (`global.css`).
- Type-only imports use the inline style `import { type Foo }`.
- camelCase files and folders, PascalCase components and types. Descriptive names, no abbreviations.
