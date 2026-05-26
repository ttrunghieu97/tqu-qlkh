# MongoDB Connection Budget Design

## Goal
Reduce MongoDB Atlas Free cluster connection pressure with an enterprise-grade DB client lifecycle and query strategy, without changing public app behavior.

## Context
Atlas shows 487/500 connections. App traffic appears low, so the likely cause is connection fan-out from runtime instances multiplied by MongoDB driver pool size. The current DB client caches connected client/db per process, but concurrent cold starts can still create duplicate connection attempts before the first connection is cached.

## Decisions
- Keep Atlas Free compatible by default.
- Make pool limits configurable through environment variables.
- Cache the MongoDB connection promise so concurrent callers share one in-flight connect.
- Keep `minPoolSize=0` to avoid idle connection pressure.
- Keep `/api/health` shallow by default. Do not ping DB on every health check.
- Avoid broad infrastructure changes or auth changes.
- Reduce avoidable DB work in research listing by making counts opt-in.

## Architecture
### Configuration
Add parsed env getters:
- `MONGODB_MAX_POOL_SIZE`, default `2`.
- `MONGODB_MAX_CONNECTING`, default `1`.
- `MONGODB_MAX_IDLE_TIME_MS`, default `30000`.
- `MONGODB_SERVER_SELECTION_TIMEOUT_MS`, default `5000`.
- `MONGODB_CONNECT_TIMEOUT_MS`, default `5000`.
- `MONGODB_SOCKET_TIMEOUT_MS`, default `30000`.

Invalid numeric env values fall back to defaults instead of producing `NaN`.

### Connection lifecycle
`lib/db/mongodb.ts` should cache:
- `cachedClient`
- `cachedDb`
- `clientPromise`

If a connection is already in progress, all callers await the same promise. If connection fails, clear the promise so future requests can retry.

### Query pressure
`/api/research` should keep data response compatible, but counts should only run when `includeTotals=true`. If omitted, return totals as `null` or omit totals if compatible with current frontend types. Prefer preserving response shape with nullable totals.

### Observability
Log connection failures with shared logger. Avoid logging secrets. Health remains `{ status: "OK" }` unless a future explicit DB health endpoint is added.

## Verification
- Unit tests for numeric env parsing.
- Unit tests for pagination/totals query parsing.
- `pnpm test`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm build`

## Non-goals
- No Atlas upgrade.
- No auth.
- No browser verification.
- No destructive DB changes.
- No migration.

## Success criteria
- Default max pool size is 2, not 10.
- Concurrent connection callers reuse one in-flight promise per process.
- Invalid numeric env values never become MongoDB driver options.
- Research list no longer performs count queries unless requested.
- Automated checks pass.
