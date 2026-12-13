# AIGAMERIA · Competitive Arena

A game-native competitive hub: a match center, tournament deck and arena worlds for
EA Sports FC, Counter-Strike 2, Call of Duty, MOBA and fighting games.

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Motion · Three.js

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production bundle in dist/
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run typecheck` | `tsc --noEmit` over the whole project |
| `npm test` | logic unit tests (`node:test` via tsx) |
| `npm run lint` | alias of `typecheck` |

## Architecture

```
src/
  api/                     transport + data layer (the only place that knows HTTP)
    config.ts              env-driven config: base URL, mode, timeout, ws URL
    client.ts              fetch wrapper: JSON, timeouts, abort, ApiError, error sink
    endpoints.ts           every arena endpoint path
    types.ts               wire DTOs + ArenaDataBundle + ArenaDataSource
    mappers.ts             DTO → domain mapping with safe defaults
    arenaAdapter.ts        HttpArenaDataSource · LocalArenaDataSource · resolver
    fixtures/              sample matches, majors and local challenge builder
  services/
    competitionsService.ts thin facade the UI imports (data source agnostic)
    localVisionAgent.ts    client-side gameplay vision (OCR + Florence-2 worker)
  components/              presentational layers
    competitions/          Match Center, Tournaments, My Arena, match sheet
    worlds/                per-discipline hero framing + signature atmosphere
    ui/                    icons, buttons, segmented nav, atmosphere
  types/, utils/           domain models and pure logic (tested)
```

### Data flow

`components → services/competitionsService → api/arenaAdapter → api/client → backend`

Components never call `fetch`, never read env vars and never touch fixtures.
`resolveArenaDataSource()` picks the adapter once at module load:

- **live** — `HttpArenaDataSource`, used when `VITE_API_BASE_URL` is set. If the
  backend is unreachable, `fetchBundle()` resolves an empty bundle so the arena shows
  its empty states. A write is awaited, and the card moves only when the arena
  accepted it; a refused like, join, fan pick, prediction or challenge says so in
  the arena and leaves the match as it was.
- **local** — `LocalArenaDataSource`, serving an empty bundle (no seeded data) and
  refusing every write, because no backend stands behind it. Selected when no base
  URL is configured or `VITE_ARENA_MODE="local"`.

The app ships with **no sample data**: every list starts empty and fills from the API.
The refresh button in the Arena Hub header re-requests the bundle at any time.

Wiring a real backend only needs `VITE_API_BASE_URL` (REST) plus the same origin's
WebSocket (`/ws/competitions`); if its payloads differ, edit `api/types.ts` and
`api/mappers.ts` — no component changes.

### Error handling

Every request funnels through `request()` in `api/client.ts`, which normalises failures
into `ApiError` (`unconfigured`, `timeout`, `network`, `http`, `parse`) and publishes
them to subscribers of `onApiError`, the single hook for logging/telemetry.

## Environment

Copy `.env.example` to `.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Arena REST origin (also used for the WebSocket). Empty → fixtures |
| `VITE_ARENA_MODE` | `auto` (default), `live` or `local` |
| `VITE_API_TIMEOUT_MS` | Per-request timeout, default `12000` |
| `VITE_GAME_CHAT_URL` | Optional deployed Game-chat URL when not mounted locally |

## Design system

`src/index.css` holds the token layer: obsidian/graphite ramps, hairlines, emissive
accents, chamfered geometry, panel/well surfaces, status pills, meters and the complete
button state machine (idle, hover sheen, pressed compression, selected indicator,
disabled). Per-game art direction lives in `utils/disciplineWorlds.ts` and
`components/worlds/*`, so selecting a discipline re-skins palette, geometry, HUD framing,
layout rhythm and signature atmosphere.

Motion respects `prefers-reduced-motion` everywhere.

## CI

`.github/workflows/ci.yml` runs typecheck, unit tests and the production build on every
push to `main` and on pull requests.
