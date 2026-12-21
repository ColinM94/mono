# Bullet Journal

A personal bullet journal PWA: rapid logging of tasks (•), events (○) and notes (–) per day, with done (×), migrate (>) and cancel. Works offline and syncs through Firebase.

## Setup

1. Create a Firebase project, enable **Authentication → Email link (passwordless sign-in)** and **Firestore**, and add a web app.
2. Copy `.env.example` to `.env` and fill in the web app config.
3. `pnpm install`
4. `pnpm dev`

## Deploy

```sh
firebase login
firebase use --add   # pick your project
pnpm deploy          # builds, then deploys hosting + firestore.rules
```
