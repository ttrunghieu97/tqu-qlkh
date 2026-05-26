# No-Auth Enterprise Remediation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harden API/data/upload behavior and refactor shared frontend logic while keeping every endpoint public and skipping browser verification.

**Architecture:** Keep public access unchanged. Add pure helpers for API responses, research row mapping, and upload metadata verification; refactor large UI files only enough to share logic and reduce duplication. Verify through typecheck, lint, build, and unit tests.

**Tech Stack:** Next.js 16, React 19, TypeScript, MongoDB, R2/S3 SDK, react-hook-form, Zod, shadcn/ui, pnpm, Vitest.

---

## File map

- Create: `lib/api/responses.ts` — stable JSON success/error helpers.
- Create: `lib/research/row-mapper.ts` — shared API-to-row transform for table/export.
- Create: `lib/research/row-mapper.test.ts` — unit tests for transform/filter/export basics.
- Create: `lib/research/query-service.test.ts` — unit tests for pagination parsing.
- Modify: `app/api/research/route.ts` — use response helper.
- Modify: `app/api/uploads/presign/route.ts` — generic public errors, typed response helper.
- Modify: `app/api/files/[...path]/route.ts` — generic logging/response consistency.
- Modify: `app/api/research/files/archive/route.ts` — no auth; safer archive naming/errors.
- Modify: `lib/storage/r2.ts` — add `headFileInR2()` and safer archive listing metadata.
- Modify: `lib/research/submission-service.ts` — verify uploaded refs before DB save; safer cleanup.
- Modify: `components/features/research-data/research-table.tsx` — consume shared row mapper.
- Modify: `components/features/research-data/excel-export-button.tsx` — export current filtered rows via props.
- Modify: `package.json` — add Vitest script/dev dependency if needed.
- Modify: `README.md` — replace credential-like URI.

---

### Task 1: Test setup

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Add Vitest dependency and script**

Update `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --max-warnings=0",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "devDependencies": {
    "vitest": "latest"
  }
}
```

Keep existing deps unchanged; only add missing script/dependency.

- [ ] **Step 2: Install dependency**

Run:

```bash
pnpm install
```

Expected: lockfile updates, install exits 0.

- [ ] **Step 3: Run empty test command**

Run:

```bash
pnpm test
```

Expected: exits non-zero if no tests yet. Continue to next task.

---

### Task 2: API response helper

**Files:**
- Create: `lib/api/responses.ts`
- Modify: `app/api/research/route.ts`
- Modify: `app/api/uploads/presign/route.ts`

- [ ] **Step 1: Create response helper**

Create `lib/api/responses.ts`:

```ts
import { NextResponse } from "next/server";

export type ApiSuccess<T> = { success: true } & T;
export type ApiFailure = { success: false; error: string };

export function ok<T extends Record<string, unknown>>(body: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, ...body }, init);
}

export function fail(error: string, status = 500) {
  return NextResponse.json({ success: false, error }, { status });
}
```

- [ ] **Step 2: Update research route**

Replace error response in `app/api/research/route.ts` with:

```ts
import { fail } from "@/lib/api/responses";
```

Catch block:

```ts
  } catch (error) {
    logger.error("research_data_fetch_failed", error);
    return fail("Khong the lay du lieu", 500);
  }
```

Keep public GET unchanged.

- [ ] **Step 3: Update presign route errors**

In `app/api/uploads/presign/route.ts`, import `fail`:

```ts
import { fail } from "@/lib/api/responses";
```

Replace invalid parse response with:

```ts
      return fail("Du lieu upload khong hop le", 400);
```

Replace catch response with:

```ts
    return fail("Khong the tao upload URL", 500);
```

Do not return raw `error.message`.

- [ ] **Step 4: Verify**

Run:

```bash
pnpm typecheck
pnpm lint
```

Expected: both exit 0.

---

### Task 3: Pagination tests and query hardening

**Files:**
- Create: `lib/research/query-service.test.ts`
- Modify: `lib/research/query-service.ts`

- [ ] **Step 1: Add failing tests**

Create `lib/research/query-service.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { parseResearchPagination } from "./query-service";

describe("parseResearchPagination", () => {
  it("uses defaults when params are missing", () => {
    expect(parseResearchPagination(new URLSearchParams())).toEqual({ limit: 100, skip: 0 });
  });

  it("clamps invalid numbers to safe values", () => {
    expect(parseResearchPagination(new URLSearchParams("limit=abc&skip=-10"))).toEqual({ limit: 100, skip: 0 });
  });

  it("caps limit at 500", () => {
    expect(parseResearchPagination(new URLSearchParams("limit=9999&skip=5"))).toEqual({ limit: 500, skip: 5 });
  });
});
```

- [ ] **Step 2: Run test to verify current bug**

Run:

```bash
pnpm test lib/research/query-service.test.ts
```

Expected: invalid-number test fails because `Number.parseInt("abc")` produces `NaN`.

- [ ] **Step 3: Harden parser**

Replace `parseResearchPagination` in `lib/research/query-service.ts` with:

```ts
function parsePositiveInt(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function parseResearchPagination(searchParams: URLSearchParams) {
  const rawLimit = parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT);
  const rawSkip = parsePositiveInt(searchParams.get("skip"), 0);
  const limit = Math.min(Math.max(rawLimit, 1), MAX_LIMIT);
  const skip = Math.max(rawSkip, 0);

  return { limit, skip };
}
```

- [ ] **Step 4: Verify**

Run:

```bash
pnpm test lib/research/query-service.test.ts
pnpm typecheck
```

Expected: both exit 0.

---

### Task 4: Shared research row mapper

**Files:**
- Create: `lib/research/row-mapper.ts`
- Create: `lib/research/row-mapper.test.ts`
- Modify: `components/features/research-data/research-table.tsx`
- Modify: `components/features/research-data/excel-export-button.tsx`

- [ ] **Step 1: Create mapper test**

Create `lib/research/row-mapper.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { mapResearchApiDataToRows } from "./row-mapper";
import type { ResearchApiData } from "./api-types";

const apiData: ResearchApiData = {
  Detai: [{ recordKey: "deTai:1", khoa: "K1", boMon: "BM1", hoVaTen: "A", dinhMuc: "100", deTaiList: [{ id: "d1", loaiDeTai: "capTruong", tenDeTai: "DT", thanhVien: ["A", "B"], nghiemThuLoai: "kha", soTietQuyDoi: "10", soTietDaThucHien: "8", taiLieuPaths: [] }] }],
  Baibao: [],
  Sach: [],
  Huongdan: [],
  Giaithuong: [],
};

describe("mapResearchApiDataToRows", () => {
  it("maps research API data into stable table rows", () => {
    expect(mapResearchApiDataToRows(apiData)).toEqual([
      expect.objectContaining({
        recordKey: "deTai:1",
        itemKey: "deTai:1:d1",
        khoa: "K1",
        boMon: "BM1",
        hoVaTen: "A",
        ten: "DT",
        loai: "Đề tài",
        thanhVien: "A, B",
      }),
    ]);
  });
});
```

- [ ] **Step 2: Run failing test**

Run:

```bash
pnpm test lib/research/row-mapper.test.ts
```

Expected: fail because `row-mapper.ts` does not exist.

- [ ] **Step 3: Create mapper**

Create `lib/research/row-mapper.ts` with exported `ResearchRow` and `mapResearchApiDataToRows(apiData)` using the current mapping logic from `research-table.tsx`. Include all row fields currently used by table/export:

```ts
import type { ResearchApiData } from "./api-types";

export interface ResearchRow {
  khoa: string;
  boMon: string;
  hoVaTen: string;
  dinhMuc: string;
  recordKey?: string;
  itemKey?: string;
  ten: string;
  soTietQuyDoi: string;
  soTietDaThucHien: string;
  loai: string;
  thanhVien: string;
  taiLieuPaths?: Array<{ url: string; pathname: string; size: number; uploadedAt?: string; contentType?: string; contentDisposition?: string }>;
  loaiDeTai?: string;
  nghiemThu?: string;
  tacGia?: string;
  tapChi?: string;
  xepHang?: string;
  soTap?: string;
  doi?: string;
  loaiSach?: string;
  nhaXuatBan?: string;
  namXuatBan?: string;
  taiLieuNoiBo?: boolean;
}

const formatMembers = (members: string | string[]) => Array.isArray(members) ? members.join(", ") : members;

export function mapResearchApiDataToRows(apiData: ResearchApiData): ResearchRow[] {
  const rows: ResearchRow[] = [];

  apiData.Detai.forEach((item) => item.deTaiList.forEach((detai) => rows.push({
    khoa: item.khoa, boMon: item.boMon, hoVaTen: item.hoVaTen, dinhMuc: item.dinhMuc,
    recordKey: item.recordKey, itemKey: item.recordKey ? `${item.recordKey}:${detai.id}` : undefined,
    ten: detai.tenDeTai, soTietQuyDoi: detai.soTietQuyDoi, soTietDaThucHien: detai.soTietDaThucHien,
    loai: "Đề tài", thanhVien: formatMembers(detai.thanhVien), taiLieuPaths: detai.taiLieuPaths || [],
    loaiDeTai: detai.loaiDeTai, nghiemThu: detai.nghiemThuLoai,
  })));

  apiData.Baibao.forEach((item) => item.baiBaoList.forEach((baibao) => rows.push({
    khoa: item.khoa, boMon: item.boMon, hoVaTen: item.hoVaTen, dinhMuc: item.dinhMuc,
    recordKey: item.recordKey, itemKey: item.recordKey ? `${item.recordKey}:${baibao.id}` : undefined,
    ten: baibao.tenBaiBao, soTietQuyDoi: baibao.soTietQuyDoi, soTietDaThucHien: baibao.soTietDaThucHien,
    loai: "Bài báo", thanhVien: formatMembers(baibao.thanhVien), taiLieuPaths: baibao.taiLieuPaths || [],
    tacGia: baibao.tacGia, tapChi: baibao.dangTrenTapChi, xepHang: baibao.xepHangTapChi, soTap: baibao.soTap, doi: baibao.soDOI,
  })));

  apiData.Sach.forEach((item) => item.sachList.forEach((sach) => rows.push({
    khoa: item.khoa, boMon: item.boMon, hoVaTen: item.hoVaTen, dinhMuc: item.dinhMuc,
    recordKey: item.recordKey, itemKey: item.recordKey ? `${item.recordKey}:${sach.id}` : undefined,
    ten: sach.tenSach, soTietQuyDoi: "N/A", soTietDaThucHien: "N/A", loai: "Sách", thanhVien: "", taiLieuPaths: sach.taiLieuPaths || [],
    loaiSach: sach.loaiSach, nhaXuatBan: sach.nhaXuatBan, namXuatBan: sach.namXuatBan, taiLieuNoiBo: sach.taiLieuNoiBo,
  })));

  apiData.Huongdan.forEach((item) => item.huongDanSVList.forEach((huongdan) => rows.push({
    khoa: item.khoa, boMon: item.boMon, hoVaTen: item.hoVaTen, dinhMuc: item.dinhMuc,
    recordKey: item.recordKey, itemKey: item.recordKey ? `${item.recordKey}:${huongdan.id}` : undefined,
    ten: huongdan.tenDeTai, soTietQuyDoi: "N/A", soTietDaThucHien: "N/A", loai: "Hướng dẫn SV", thanhVien: "", taiLieuPaths: huongdan.taiLieuPaths || [],
    nghiemThu: huongdan.nghiemThuLoai,
  })));

  apiData.Giaithuong.forEach((item) => item.giaiThuongList.forEach((giaithuong) => rows.push({
    khoa: item.khoa, boMon: item.boMon, hoVaTen: item.hoVaTen, dinhMuc: item.dinhMuc,
    recordKey: item.recordKey, itemKey: item.recordKey ? `${item.recordKey}:${giaithuong.id}` : undefined,
    ten: giaithuong.tenGiaiThuong, soTietQuyDoi: "N/A", soTietDaThucHien: "N/A", loai: "Giải thưởng", thanhVien: "", taiLieuPaths: giaithuong.taiLieuPaths || [],
  })));

  return rows.sort((a, b) => {
    if (a.khoa !== b.khoa) return a.khoa.localeCompare(b.khoa);
    if (a.boMon !== b.boMon) return a.boMon.localeCompare(b.boMon);
    return a.hoVaTen.localeCompare(b.hoVaTen);
  });
}
```

- [ ] **Step 4: Update research table**

In `components/features/research-data/research-table.tsx`:
- import `mapResearchApiDataToRows` and `ResearchRow` from `@/lib/research/row-mapper`.
- remove local `ResearchRow` interface and local `formatMembers`.
- replace manual `allRows` construction in `fetchData` with:

```ts
if (result.success) {
  setData(mapResearchApiDataToRows(result.data));
}
```

- [ ] **Step 5: Update export component props**

In `components/features/research-data/excel-export-button.tsx`:
- import `ResearchRow` from mapper.
- change component signature to:

```ts
export default function ExcelExportComponent({ rows }: { rows: ResearchRow[] }) {
```

- remove `fetchData` and `processApiData`.
- make `exportToExcel` use `rows` instead of fetching `/api/research`.
- if `rows.length === 0`, return early after setting loading false.

- [ ] **Step 6: Pass filtered rows from table**

In `research-table.tsx`, replace:

```tsx
<ExcelExportComponent />
```

with:

```tsx
<ExcelExportComponent rows={filteredData} />
```

- [ ] **Step 7: Verify**

Run:

```bash
pnpm test lib/research/row-mapper.test.ts
pnpm typecheck
pnpm lint
```

Expected: all exit 0.

---

### Task 5: Upload metadata verification

**Files:**
- Modify: `lib/storage/r2.ts`
- Modify: `lib/research/submission-service.ts`

- [ ] **Step 1: Add R2 HEAD helper**

In `lib/storage/r2.ts`, import `HeadObjectCommand` from `@aws-sdk/client-s3` and add:

```ts
export async function headFileInR2(key: string): Promise<{ contentLength?: number; contentType?: string }> {
  if (!validateR2Key(key)) {
    throw new Error("Invalid file path");
  }

  const response = await getR2Client().send(
    new HeadObjectCommand({
      Bucket: env.r2Bucket,
      Key: key,
    })
  );

  return {
    contentLength: response.ContentLength,
    contentType: response.ContentType,
  };
}
```

- [ ] **Step 2: Verify uploaded refs before save**

In `lib/research/submission-service.ts`, import `headFileInR2` and add before `deleteRemovedFiles`:

```ts
async function verifyUploadedFiles(itemList: ResearchItem[]): Promise<void> {
  const files = itemList.flatMap((item) => item.taiLieuPaths || []);

  await Promise.all(files.map(async (file) => {
    const metadata = await headFileInR2(file.pathname);
    if (metadata.contentLength !== undefined && metadata.contentLength !== file.size) {
      throw new Error("Kich thuoc file upload khong khop");
    }
  }));
}
```

Then in `handleResearchForm`, after `const itemList = validateList(...)` add:

```ts
    await verifyUploadedFiles(itemList);
```

- [ ] **Step 3: Safer cleanup order**

Keep cleanup after verification and before DB save for now. Do not delete if verification fails.

- [ ] **Step 4: Verify**

Run:

```bash
pnpm typecheck
pnpm lint
```

Expected: both exit 0.

---

### Task 6: Archive endpoint safety without auth

**Files:**
- Modify: `app/api/research/files/archive/route.ts`

- [ ] **Step 1: Sanitize archive names**

Add helper:

```ts
function toArchiveName(key: string): string {
  return key
    .replace(/^QLKH\//, "")
    .split("/")
    .filter((segment) => segment && segment !== "." && segment !== "..")
    .join("/");
}
```

Replace:

```ts
const relativePath = file.key.replace(/^QLKH\//, "");
```

with:

```ts
const relativePath = toArchiveName(file.key);
```

- [ ] **Step 2: Set stable error status if archive setup fails before streaming**

Keep streaming public. Ensure logged errors stay server-side; do not expose raw stack in response body.

- [ ] **Step 3: Verify**

Run:

```bash
pnpm typecheck
pnpm lint
```

Expected: both exit 0.

---

### Task 7: README and tooling cleanup

**Files:**
- Modify: `README.md`
- Modify: `package.json` if safe

- [ ] **Step 1: Remove credential-like Mongo URI**

Replace `README.md` line showing concrete credentials with:

```md
- MongoDB URI: `mongodb://<user>:<password>@localhost:27017`
```

- [ ] **Step 2: Align Next ESLint config only if package install already touched deps**

If `pnpm install` changed lockfile successfully, update `eslint-config-next` in `package.json` to match current `next` major/version intent:

```json
"eslint-config-next": "16.2.6"
```

If pnpm cannot resolve exact version, leave as-is and report.

- [ ] **Step 3: Verify**

Run:

```bash
pnpm install
pnpm lint
pnpm typecheck
```

Expected: install and checks exit 0. If exact eslint-config-next version unavailable, revert only that version change and rerun.

---

### Task 8: Final automated verification

**Files:**
- No new code files unless prior tasks require fixes.

- [ ] **Step 1: Run full checks**

Run:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

Expected: all exit 0.

- [ ] **Step 2: Report verification scope**

Final response must state:

```text
Verified: pnpm test, pnpm typecheck, pnpm lint, pnpm build.
Not verified: browser/manual UI flow, per user instruction.
```

- [ ] **Step 3: Do not commit unless explicitly requested**

No commit in this session unless user asks.

---

## Self-review

- Spec coverage: no auth, no browser verification, API/data/upload hardening, shared mapper, tests, docs covered.
- Placeholder scan: no TBD/TODO; each code task has concrete edits.
- Type consistency: `ResearchRow`, `mapResearchApiDataToRows`, `headFileInR2`, `ok`, `fail` defined before use.
- Scope check: keeps app public and avoids broad generated-client/TanStack migration.
