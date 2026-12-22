# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

The sections below add to AGENTS.md.

## Which database a command hits

`.env` holds the **production** Neon URL and `.env.development` the dev one.

- `npm run dev` uses dev: Next loads `.env.development` over `.env`.
- `npx prisma ...`, `npm run build` and `npm run start` use **production**: `prisma.config.ts` loads only `.env`, and Next in production mode ignores `.env.development`. `npm run build` also applies pending migrations.

A `DATABASE_URL` set in the shell wins over both files, so to target dev:

```sh
DATABASE_URL="$(grep '^DATABASE_URL=' .env.development | cut -d= -f2- | tr -d '"')" npx prisma migrate deploy
```

## Commands

```sh
npx tsc --noEmit                                          # typecheck (no npm script for it)
npx prisma migrate dev --create-only --name <name>        # generate a migration without applying it (set DATABASE_URL as above)
k6 run --vus 1 --iterations 1 load-tests/posts.js         # smoke-run one load-test script
```

The two pg_trgm GIN indexes on `Post.title` and `Post.content` exist only in the `add_performance_indexes` SQL, not in `schema.prisma`. Check generated migrations for `DROP INDEX "Post_*_trgm_idx"` and remove it.

### Load tests

There are no unit tests; `load-tests/` contains k6 scripts. They and the token scripts default to `BASE_URL=https://spacemonkey.onrender.com` (production), and most of them write data. Set `BASE_URL=http://localhost:3000` for local runs. They need `SESSION_TOKEN=$(node scripts/get-session-token.js)`, or `TOKEN_POOL` for multi-user runs. That script's stdout must contain only the token, so don't add logging to it. Full procedure: `load-tests/RUNNER_GUIDE.md`.

## API route conventions

- Responses are `{ data }` or `{ error }` with a status code; paginated lists add `meta: { page, totalPages, total }`. The client helper `lib/api.ts` unwraps `data` and throws on errors, but drops `meta`, so paginated callers use raw `fetch`.
- `middleware.ts` only covers pages (`/dashboard`, `/profile`, `/community`, `/events`). Each API handler must check `getServerSession(authOptions)` itself.
- `getDb()` is async, and route `params` is a Promise; await both.
- Post lists go through `attachScore()` (`utils/postScore.ts`), which adds `score`, `userVote` and `commentCount` in batched queries. The query must include `_count: { select: { comments: true } }`.
- Vote, follow, join and favorite are toggles on a single POST. They rely on `@@unique` constraints and handle Prisma `P2002` (voting also retries on `P2025`) to stay race-safe; keep that when editing them.
- Community permissions come from `CommunityMember.role` (`MEMBER` / `MODERATOR`), not `User.role`. The creator becomes a moderator, posting in a community requires membership, and moderators can delete its posts and remove members.
- `communityId` means different things on `/api/posts`: a **slug** in the GET query, a database **id** in the POST body.
- `sort=popular` on `GET /api/posts` is accepted but currently orders by date, the same as `recent`.

## Frontend

- There are two root layouts, so moving between them is a full page load:
  - `app/(site)/` is only the landing page at `/`. It is styled by the plain CSS/JS design kit in `public/assets/` plus `site-css.ts`, without Tailwind. Signed-in users are redirected to `/home`. `KitScripts` loads the kit's modules after hydration because they edit the DOM.
  - `app/(app)/` is everything else, on Tailwind with the tokens in `app/globals.css`.
- Most app pages are client components that fetch from the API routes. `/home` ("Tonight") is a server page that redirects signed-out users to `/auth`. `/dashboard` only redirects to `/home`.
- Themes are `light`, `dark` and `red`. Red uses black and white tokens under a multiply overlay (`.red body::after`), so it tints the map canvas too. Don't add red-specific colours.
- Sun, Moon and twilight times are computed in `lib/sky.ts` for the place saved by the map (`lib/observer.ts`).
- Client pages can't export `metadata`, so they set titles with `usePageTitle` (`lib/page-title.ts`).

## Stellarium assets

The app loads the engine from the committed build in `public/stellarium-build/`, and sky data from `public/test-skydata/` (paths in `constants.ts`). Nothing in the app code references the `public/stellarium-web-engine/` submodule; it is the upstream source. `/api/health` reports whether the built JS and WASM files are present.

The engine's observer takes latitude, longitude, yaw and pitch in **radians**. App state keeps degrees and `applyLocation` in `hooks/useStellariumEngine.ts` converts.

To add a sky catalog or a layer toggle, add an entry to `DATA_SOURCES` or `CONTROL_BUTTONS` in `constants.ts`.
