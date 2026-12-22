# AGENTS.md

## Working directory
All commands run from the repo root. The API lives in Next.js route handlers under `app/api/`.

## Setup
- `git submodule update --init --recursive` — optional; fetches the upstream Stellarium Web Engine source into `public/stellarium-web-engine/`. The app runs from the committed build in `public/stellarium-build/`.
- `npm install`

## Commands
```
npm run dev        # Next.js dev server with Turbopack
npm run build
npm run lint       # ESLint v9 flat config (next/core-web-vitals + next/typescript)
```
There is **no** `npm test` or `npm run typecheck`. Lint is the only code-quality gate.

## Architecture
- **Stellarium Web Engine** is a prebuilt WASM bundle (`public/stellarium-build/`) loaded via dynamic `<script>` injection in `hooks/useStellariumEngine.ts`. The engine has no published TypeScript types — the hand-crafted types in `types.ts` are the only source of truth for the engine's surface area.
- The Stellarium component is loaded at `/map` with `next/dynamic({ ssr: false })` — WASM cannot render server-side.
- Location state (`useObserverLocation`) is decoupled from the engine. `useSyncObserverLocation` pushes location edits into the live engine observer.
- The engine's `change` callback fires on every property update. `hovered` events are explicitly **filtered out** to avoid excessive re-renders.
- shadcn/ui ("new-york" style, RSC enabled), Tailwind CSS v4 (`@import "tailwindcss"` syntax), React 19, Next.js 15 App Router.

## Backend (API routes)
- **Database**: PostgreSQL (Neon). Prisma 7.9 with `@prisma/adapter-pg` + `pg` driver.
- **Auth**: next-auth v4 credentials provider. Session via JWT. `NEXTAUTH_SECRET` env var is **required** — the name is `NEXTAUTH_SECRET`, not `AUTH_SECRET`.
- **Prisma 7 quirks**: Requires a driver adapter. Client is generated to `generated/prisma/` (custom output path). Import from `@/generated/prisma/client` — NOT from `@prisma/client`.
- **IPv6 issue**: This machine can't reach IPv6 addresses. The `pg` library tries all DNS-resolved IPs in parallel but IPv6 times out first. The fix: resolve DNS to IPv4 manually (`dns.resolve4`) and pass the IP as `host` + `servername` in SSL options for SNI. This is in `lib/db.ts`.
- **Database URL**: Neon pooler endpoint, no query params needed. The `pg` library handles SSL via `ssl: { rejectUnauthorized: false, servername: hostname }`.

## Key files
| File | Purpose |
|------|---------|
| `types.ts` | Hand-written TypeScript definitions for the Stellarium WASM engine |
| `constants.ts` | Stellarium URIs, data sources, control toggles, default observer location |
| `hooks/useStellariumEngine.ts` | Engine script injection, initialization, and change-event bridge |
| `hooks/useObserverLocation.ts` | Manual/geolocate/city-search location state |
| `components/stellarium.tsx` | "use client" orchestrator — canvas, controls, location drawer, object info |
| `utils/objectInfo.ts` | Astronomical data extraction from selected `StelObject` |
| `utils/wikipedia.ts` | Wikipedia API client for object summaries |
| `lib/db.ts` | Prisma client via `getDb()` — handles IPv4 DNS resolution + Neon SNI |
| `lib/auth.ts` | NextAuth config with credentials provider |
| `middleware.ts` | Protects `/dashboard`, `/profile`, `/community` and `/events` via next-auth middleware |

## Deployment
- **Hosting**: Render (auto-deploys on push to `main`). Build command is `npm run build`.
- **Database**: Neon PostgreSQL. Production DB URL is set via `DATABASE_URL` env var in Render dashboard.
- **Migrations**: Applied automatically during build via `prisma migrate deploy && prisma generate` (runs before `next build`). Only unapplied migrations are ever executed — safe for production.
- **Env vars required by build**: `DATABASE_URL` (Neon prod pooler URL), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`. These must be set in Render dashboard and available during the build phase.
- **Prisma client**: Regenerated every build. Local dev also generates on `npm install` via `postinstall`.

## Conventions
- `@/*` path alias maps to the frontend root (e.g. `@/components/ui/button`)
- Dark theme is the default (set in `app/(app)/layout.tsx` via `next-themes`)
- External APIs (Nominatim geocoding, Wikipedia) are called directly from the browser — no backend proxy
- Stellarium build and sky-data paths must remain in `public/` so Next.js serves them as static assets