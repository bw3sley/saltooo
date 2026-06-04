# Salto

Salto is a single-player word game in Brazilian Portuguese. Everyone gets the same challenge at midnight Brasília time. The browser stores each player's progress.

## Setup

Use npm. Run `npm ci` in a fresh checkout. Use `npm run dev` for development and `npm start` to serve the output of `npm run build`.

## Project structure

- Use English names in lowercase `kebab-case` for files and folders. Keep the conventional filenames for agent and design guides. Keep the UI in Brazilian Portuguese.
- Use named exports in application modules. Follow framework conventions for special Next.js files.
- Use `./` for imports within the same folder and `@/` for imports across folders. The alias points to `src/` in both `tsconfig.json` and `vitest.config.ts`.
- Keep pages and routes in `src/app/`. The dynamic route `GET /api/challenge` returns only today's challenge. Keep the list in `src/constants/challenges.ts` out of client code.
- Centralize requests in `src/http/game.ts`. Game logic in `src/utils/game.ts` must run without React, a browser, or network access.
- The store in `src/stores/game-store.ts` uses Zustand and Immer. Before changing the `salto` key or any persisted fields, check how `src/app/layout.tsx` reads the initial theme and how `src/components/game.tsx` rehydrates the store. Preserve saved games.

## Local guides

- [Components](src/components/AGENTS.md) covers how to separate shared UI from game components, handle keyboard input, and work with modals. Also read [DESIGN.md](DESIGN.md) when changing the UI.
- [Challenges](src/constants/AGENTS.md) explains how to update the schedule and regenerate the dictionary.

## Verification

Run `npm test`, `npm run typecheck`, and `npm run build`. Keep Vitest tests alongside the code they cover and use the `.spec.ts` suffix. For cache changes, also test the production build. The app registers `public/sw.js` only in production.

Update the relevant guide when changing a convention. Keep `CLAUDE.md` limited to an import of this file.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
