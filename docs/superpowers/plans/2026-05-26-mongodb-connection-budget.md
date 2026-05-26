# MongoDB Connection Budget Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reduce Atlas connection pressure by making MongoDB pool limits explicit, safe, and shared across concurrent callers.

**Architecture:** Add env parsing helpers with safe numeric defaults, cache the in-flight MongoDB connection promise, and make expensive research totals opt-in. Keep public API behavior otherwise unchanged and verify only with automated checks.

**Tech Stack:** Next.js 16, TypeScript, MongoDB driver, Vitest, pnpm.

---

## File map

- Modify: `lib/config/env.ts` — add safe numeric env parser and MongoDB connection budget getters.
- Create: `lib/config/env.test.ts` — test numeric parsing defaults and invalid input behavior.
- Modify: `lib/db/mongodb.ts` — use env-driven pool settings and cache `clientPromise`.
- Modify: `lib/research/query-service.ts` — parse `includeTotals=true`; avoid count queries by default.
- Modify: `lib/research/query-service.test.ts` — cover totals opt-in behavior.
- Verify only: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`.

---

### Task 1: Env numeric parsing

**Files:**
- Modify: `lib/config/env.ts`
- Create: `lib/config/env.test.ts`

- [ ] **Step 1: Write failing env parser tests**

Create `lib/config/env.test.ts`:

```ts
import { afterEach, describe, expect, it } from "vitest";
import { readOptionalIntEnv } from "./env";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe("readOptionalIntEnv", () => {
  it("returns fallback when env is missing", () => {
    delete process.env.TEST_INT;
    expect(readOptionalIntEnv("TEST_INT", 2)).toBe(2);
  });

  it("returns parsed integer when env is valid", () => {
    process.env.TEST_INT = "7";
    expect(readOptionalIntEnv("TEST_INT", 2)).toBe(7);
  });

  it("returns fallback when env is invalid", () => {
    process.env.TEST_INT = "abc";
    expect(readOptionalIntEnv("TEST_INT", 2)).toBe(2);
  });

  it("returns fallback when env is below minimum", () => {
    process.env.TEST_INT = "0";
    expect(readOptionalIntEnv("TEST_INT", 2, { min: 1 })).toBe(2);
  });
});
```

- [ ] **Step 2: Run failing test**

Run:

```bash
pnpm test lib/config/env.test.ts
```

Expected: fails because `readOptionalIntEnv` is not exported.

- [ ] **Step 3: Implement parser and MongoDB budget getters**

Modify `lib/config/env.ts` to include:

```ts
export function readOptionalIntEnv(
  name: string,
  fallback: number,
  options: { min?: number; max?: number } = {}
): number {
  const value = process.env[name];
  if (!value) return fallback;

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  if (options.min !== undefined && parsed < options.min) return fallback;
  if (options.max !== undefined && parsed > options.max) return fallback;

  return parsed;
}
```

Add env getters:

```ts
  get mongodbMaxPoolSize() {
    return readOptionalIntEnv("MONGODB_MAX_POOL_SIZE", 2, { min: 1 });
  },
  get mongodbMaxConnecting() {
    return readOptionalIntEnv("MONGODB_MAX_CONNECTING", 1, { min: 1 });
  },
  get mongodbMaxIdleTimeMs() {
    return readOptionalIntEnv("MONGODB_MAX_IDLE_TIME_MS", 30000, { min: 1000 });
  },
  get mongodbServerSelectionTimeoutMs() {
    return readOptionalIntEnv("MONGODB_SERVER_SELECTION_TIMEOUT_MS", 5000, { min: 1000 });
  },
  get mongodbConnectTimeoutMs() {
    return readOptionalIntEnv("MONGODB_CONNECT_TIMEOUT_MS", 5000, { min: 1000 });
  },
  get mongodbSocketTimeoutMs() {
    return readOptionalIntEnv("MONGODB_SOCKET_TIMEOUT_MS", 30000, { min: 1000 });
  },
```

- [ ] **Step 4: Verify parser tests**

Run:

```bash
pnpm test lib/config/env.test.ts
```

Expected: 4 tests pass.

---

### Task 2: MongoDB connection promise cache

**Files:**
- Modify: `lib/db/mongodb.ts`

- [ ] **Step 1: Replace client cache with promise-aware cache**

Modify `lib/db/mongodb.ts` so top-level state is:

```ts
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;
let clientPromise: Promise<{ client: MongoClient; db: Db }> | null = null;
```

- [ ] **Step 2: Add connector helper**

Inside `lib/db/mongodb.ts`, add:

```ts
async function createMongoConnection() {
  const client = new MongoClient(env.mongodbUri, {
    appName: "tqu-qlkh",
    maxPoolSize: env.mongodbMaxPoolSize,
    minPoolSize: 0,
    maxConnecting: env.mongodbMaxConnecting,
    maxIdleTimeMS: env.mongodbMaxIdleTimeMs,
    serverSelectionTimeoutMS: env.mongodbServerSelectionTimeoutMs,
    connectTimeoutMS: env.mongodbConnectTimeoutMs,
    socketTimeoutMS: env.mongodbSocketTimeoutMs,
  });

  await client.connect();
  const db = client.db(env.mongodbDb);
  cachedClient = client;
  cachedDb = db;

  return { client, db };
}
```

- [ ] **Step 3: Replace `connectToDatabase`**

Replace `connectToDatabase` body with:

```ts
export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  if (!clientPromise) {
    clientPromise = createMongoConnection().catch((error) => {
      clientPromise = null;
      logger.error("mongodb_connection_failed", error);
      throw new Error("Khong the ket noi den MongoDB");
    });
  }

  return clientPromise;
}
```

- [ ] **Step 4: Verify**

Run:

```bash
pnpm typecheck
pnpm lint
```

Expected: both pass.

---

### Task 3: Make totals opt-in

**Files:**
- Modify: `lib/research/query-service.ts`
- Modify: `lib/research/query-service.test.ts`

- [ ] **Step 1: Add totals parser tests**

Append to `lib/research/query-service.test.ts`:

```ts
import { shouldIncludeResearchTotals } from "./query-service";

describe("shouldIncludeResearchTotals", () => {
  it("does not include totals by default", () => {
    expect(shouldIncludeResearchTotals(new URLSearchParams())).toBe(false);
  });

  it("includes totals only when includeTotals is true", () => {
    expect(shouldIncludeResearchTotals(new URLSearchParams("includeTotals=true"))).toBe(true);
    expect(shouldIncludeResearchTotals(new URLSearchParams("includeTotals=false"))).toBe(false);
  });
});
```

- [ ] **Step 2: Run failing test**

Run:

```bash
pnpm test lib/research/query-service.test.ts
```

Expected: fails because `shouldIncludeResearchTotals` is not exported.

- [ ] **Step 3: Implement totals parser**

Add to `lib/research/query-service.ts`:

```ts
export function shouldIncludeResearchTotals(searchParams: URLSearchParams) {
  return searchParams.get("includeTotals") === "true";
}
```

- [ ] **Step 4: Avoid count queries by default**

Modify `getResearchData` in `lib/research/query-service.ts`:

```ts
export async function getResearchData(searchParams: URLSearchParams) {
  const pagination = parseResearchPagination(searchParams);
  const includeTotals = shouldIncludeResearchTotals(searchParams);
  const [records, totals] = await Promise.all([
    findResearchRecords(pagination),
    includeTotals ? countResearchRecords() : Promise.resolve(null),
  ]);

  return {
    success: true,
    data: serializeResearchData(records),
    pagination: {
      ...pagination,
      totals: totals
        ? {
            Detai: totals.deTai,
            Baibao: totals.baiBao,
            Sach: totals.sach,
            Huongdan: totals.huongDanSV,
            Giaithuong: totals.giaiThuong,
          }
        : null,
    },
  };
}
```

- [ ] **Step 5: Verify**

Run:

```bash
pnpm test lib/research/query-service.test.ts
pnpm typecheck
pnpm lint
```

Expected: all pass.

---

### Task 4: Final verification

**Files:**
- No additional changes.

- [ ] **Step 1: Run full automated verification**

Run:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Expected:
- all tests pass
- typecheck exits 0
- lint exits 0
- build exits 0

- [ ] **Step 2: Report operational next steps**

Final response should include:

```text
Deploy/restart app to drop old pools.
Check Atlas connections after 5-10 minutes.
If connections remain high, stop stale local/dev deployments and inspect deployment instance count.
```

- [ ] **Step 3: No commit**

Do not commit unless user asks.

---

## Self-review

- Spec coverage: env-driven pool budget, promise cache, totals opt-in, tests, automated verification covered.
- Placeholder scan: no TBD/TODO placeholders.
- Type consistency: `readOptionalIntEnv`, `shouldIncludeResearchTotals`, `clientPromise` defined before use.
- Scope check: no auth, no browser verification, no infra upgrade, no destructive DB changes.
