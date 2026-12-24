# CLAUDE.md

Hearth, a home controller: a Vite + React 19 + TypeScript app that controls the lights, rooms, zones, scenes and sensors on a Philips Hue bridge on the local network (heating via FRITZ!Box is planned). Part of the personal pnpm monorepo (`apps/hearth`). Not hosted anywhere: it has to run on a machine on the same network as the bridge.

## Commands

Run from the monorepo root with the `hearth:` alias (e.g. `pnpm hearth: dev`), or from this folder directly:

- `pnpm dev` — Vite dev server, also reachable from phones on the network (`--host`)
- `pnpm start` — production build, then `vite preview --host` (the bridge API works there too)
- `pnpm exec tsc --noEmit -p .` — type-check `src` and `server` (run after edits)
- `pnpm lint` — `oxlint --fix` (root `oxlint.config.ts`)

Formatting is oxfmt from the root config (single quotes, print width 100).

## How it talks to the bridge

The browser cannot call the bridge itself (self-signed HTTPS, no CORS), so `server/huePlugin.ts`, a Vite plugin running in the dev and preview servers, serves `/bridge-api/*`:

- Pairing: `/discover` (mDNS `_hue._tcp.local`, then Signify's cloud lookup, which rate-limits), then `/pair` polled while the user presses the link button. The app key is written to `.bridge.json` (gitignored), or to the path in `HUE_BRIDGE_FILE`. The key never reaches the browser.
- `/clip/*` is forwarded to the bridge's CLIP v2 API (`/clip/v2/*`) with the key.
- `/events` relays the bridge's event stream. `server/eventHub.ts` keeps one upstream connection for all browsers and sends `resync`/`bridge-offline` events when it reconnects or drops.

Anyone who can reach the dev server can control the lights; that is the trade-off of `--host`.

## Structure

- `src/services/bridge.ts` — all requests. `updateResource` updates the store at once, then sends throttled PUTs (lights 100 ms, groups 1 s, the bridge's own limits); the event stream confirms them.
- `src/stores/bridgeStore.ts` — Zustand: the paired bridge, connection state, and every CLIP resource by id. Events merge into it with `mergeDeep`.
- `src/utils/resources.ts` — derive rooms, zones, lights of a group, scenes, sensors from the flat resource map. Components select `resources` and derive in render; never return new arrays from a store selector.
- `src/utils/color.ts` — CIE xy, mirek and RGB conversions.
- `src/router.tsx` — wouter routes: `/` (home) and `/rooms/:id`, `/zones/:id` (one group's page). `app.tsx` keeps the event stream open across routes.
- `src/pages/` (pairing, home, group) and `src/components/<name>/` — component + `styles.module.css`.

## Conventions

- React via namespace: `React.useState`, never named imports from `'react'`.
- JSX attributes end with `style`, then `className`. Combine class names with `classes()` from `@mono/shared/utils`.
- Plain CSS Modules with native nesting, no Sass. Theme values live in `src/styles/theme.css`.
- `div`, `main`, `header`, `nav`, `form` and `section` are flex columns by default (`global.css`).
- Icons come from `@phosphor-icons/react`.
- camelCase files and folders, PascalCase components and types. Descriptive names, no abbreviations.
