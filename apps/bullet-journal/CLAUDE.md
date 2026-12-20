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
- `src/app.tsx` — auth gate + wouter routes (`/day/:date`, everything else redirects to today)
- `src/pages/<name>/`, `src/components/<name>/` — component + `styles.module.css`
- `src/services/` — app-level data access (`entries.ts`, `auth.ts`), built on `@mono/firebase/firestore` and `@mono/firebase/auth`. Don't import `firebase/*` directly; add a helper to `packages/firebase` instead.
- `src/stores/` — Zustand stores
- `src/types/`, `src/constants/`, `src/utils/`

## Data

- Firestore: `users/{uid}/entries/{entryId}` with `{ date: 'YYYY-MM-DD', type: 'task' | 'event' | 'note', text, status: 'open' | 'done' | 'migrated' | 'cancelled', loggedAt }`.
- `@mono/firebase`'s `addDocument` omits `createdAt`/`updatedAt` from data, so ordering uses `loggedAt`.
- `date` is the local day, never UTC (`utils/date.ts`).
- Queries use equality filters only and sort on the client, so no composite indexes are needed. If you add one, add `firestore.indexes.json` too.
- `firestore.rules` limits each user to their own `users/{uid}` subtree. Update it with any new collection.
- Firestore's persistent local cache is on, so writes are not awaited in the UI: they apply locally at once and sync later.

## Conventions

- React via namespace: `React.useState`, never named imports from `'react'`.
- JSX attributes end with `style`, then `className`. Combine class names with `classes()` from `@mono/shared/utils`.
- Plain CSS Modules with native nesting (`&`), no flat descendant chains, no Sass. Theme values live in `src/styles/theme.css`.
- `div`, `main`, `header`, `nav`, `form` and `section` are flex columns by default (`global.css`).
- Type-only imports use the inline style `import { type Foo }`.
- camelCase files and folders, PascalCase components and types. Descriptive names, no abbreviations.
