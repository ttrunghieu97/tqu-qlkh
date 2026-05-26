# Enterprise Audit Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Audit the current Next.js repository against enterprise-grade principles and produce an evidence-based remediation roadmap without changing application code.

**Architecture:** The audit is read-only. Evidence is gathered by layer, normalized into severity-ranked findings, then converted into phased remediation tickets with verification gates. Existing uncommitted user changes must be treated as owned by the user and left untouched.

**Tech Stack:** Next.js 16, React 19, TypeScript, MongoDB, S3-compatible uploads, react-hook-form, Zod, shadcn/ui, Tailwind CSS, pnpm.

---

## File map

- Read: `package.json` — scripts, dependency risk, tooling baseline.
- Read: `README.md` — documented app intent and setup.
- Read: `app/**/*.ts` and `app/**/*.tsx` — route handlers, pages, layouts, API surface.
- Read: `components/**/*.tsx` — UI structure, form flow, table/export UX.
- Read: `lib/**/*.ts` — DB, config, schemas, serializers, repositories, utilities.
- Read: `hooks/**/*.ts` and `hooks/**/*.tsx` — shared client behavior.
- Read: root config files — Next, TypeScript, ESLint, Tailwind, shadcn setup.
- Create only if requested after report: no application files. The audit deliverable is conversation output unless user asks to save it.

---

### Task 1: Baseline inventory

**Files:**
- Read: `package.json`
- Read: `README.md`
- Read: `tsconfig.json`
- Read: `next.config.*`
- Read: `components.json`
- Read: `tailwind.config.ts`

- [ ] **Step 1: Capture repo state**

Run:

```bash
git status --short
```

Expected: output may show existing modified files. Record that these are pre-existing user changes and must not be discarded.

- [ ] **Step 2: Capture recent context**

Run:

```bash
git log --oneline -5
```

Expected: recent commits describe current development direction. Use only as context, not as proof of current code behavior.

- [ ] **Step 3: Read root project metadata**

Read these files:

```text
package.json
README.md
tsconfig.json
components.json
tailwind.config.ts
```

If `next.config.*` exists, read it too.

Expected notes:
- app type and framework version
- available scripts
- TypeScript strictness
- lint/build config
- UI stack
- package manager

- [ ] **Step 4: Record baseline risks**

Add findings candidates only when backed by evidence, e.g.:

```text
[P2] Dependency/tooling version mismatch — package.json:<line>
Evidence: next version and eslint-config-next version differ.
Impact: lint/build behavior may drift.
Remediation: align framework tooling in a dedicated dependency-maintenance task.
Verification: pnpm lint && pnpm typecheck && pnpm build.
```

---

### Task 2: Architecture and boundary audit

**Files:**
- Read: `app/**/*.{ts,tsx}`
- Read: `components/**/*.{ts,tsx}` excluding `components/ui/**` unless used by app-specific code
- Read: `lib/**/*.ts`
- Read: `hooks/**/*.{ts,tsx}`

- [ ] **Step 1: Inventory app files**

Use Glob:

```text
app/**/*.{ts,tsx}
components/**/*.{ts,tsx}
lib/**/*.ts
hooks/**/*.{ts,tsx}
```

Expected: list of app routes, feature components, shared libs, hooks.

- [ ] **Step 2: Classify each file by responsibility**

For each high-signal file, classify as one of:

```text
Route/API
Page/Layout
Feature UI
Reusable UI primitive
Form state
Schema/validation
Repository/data access
Serializer/mapper
Config/env
Utility
```

Expected: detect files doing more than one responsibility.

- [ ] **Step 3: Check dependency direction**

Search for boundary smells:

```text
DB access from app route or component
API route importing UI/component code
component importing repository/DB code
feature logic scattered under app/page/layout
large form mixing navigation, state, validation, submission, upload orchestration
```

Use Grep patterns:

```text
getMongo|MongoClient|collection\(|find\(|insertOne|updateOne|deleteOne
from ["']@/lib/research/repository|from ["']../lib|from ["']@/components
```

Expected: every boundary issue has file and line evidence.

- [ ] **Step 4: Produce architecture findings**

Use this format:

```text
[P1] Boundary violation: <short title>
Evidence: <file_path>:<line_number>
Principle: app routes should orchestrate; DB/repository logic should stay behind a data boundary.
Impact: harder testing, duplicated behavior, unsafe future changes.
Remediation: introduce or tighten <specific module/boundary>.
Verification: typecheck plus targeted route/form smoke path.
```

---

### Task 3: Backend/API audit

**Files:**
- Read: `app/api/**/route.ts`
- Read: `lib/config/env.ts`
- Read: `lib/research/**/*.ts`

- [ ] **Step 1: List route handlers**

Use Glob:

```text
app/api/**/route.ts
```

Expected: route list including health, research, files, uploads.

- [ ] **Step 2: Inspect each route handler**

For each route, record:

```text
HTTP methods exported
request parsing
validation source
response shape
status codes
error response behavior
auth/authorization assumption
file/storage lifecycle
DB/repository dependency
```

Expected: route-specific evidence.

- [ ] **Step 3: Check validation and response consistency**

Search:

```text
NextResponse\.json|request\.json\(|searchParams|get\(|z\.object|safeParse|parse\(
```

Expected findings:
- unvalidated req body/query/path
- inconsistent response envelope
- catch-all 500 hiding client errors
- missing auth/permission boundary if app exposes sensitive data

- [ ] **Step 4: Check upload/file flow**

Read:

```text
app/api/uploads/presign/route.ts
app/api/files/[...path]/route.ts
```

Evaluate:

```text
file key generation
content type constraints
size constraints
path traversal protections
private/public access model
presigned URL expiry
finalization or orphan cleanup
```

Expected: identify if flow is one-phase upload only or has two-phase finalize semantics.

- [ ] **Step 5: Produce API findings**

Use this format:

```text
[P0/P1/P2] API issue: <short title>
Evidence: <file_path>:<line_number>
Risk: <security/correctness/operational risk>
Remediation: <specific route-level or shared helper change>
Verification: <typecheck/build/targeted API request/manual upload test>
```

---

### Task 4: Data layer audit

**Files:**
- Read: `lib/db/mongodb.ts`
- Read: `lib/research/repository.ts`
- Read: `lib/research/schemas.ts`
- Read: `lib/research/serializers.ts`
- Read: other `lib/research/*.ts`

- [ ] **Step 1: Inspect Mongo connection lifecycle**

Read `lib/db/mongodb.ts` and record:

```text
env dependency
connection caching
serverless/dev hot reload behavior
error behavior
DB name/source
```

Expected: evidence-backed conclusion on connection safety.

- [ ] **Step 2: Inspect repository contract**

Read `lib/research/repository.ts` and record:

```text
public functions
query filters
writes
indexes assumed
serialization/deserialization boundary
error handling
transaction needs
```

Expected: repo findings tied to functions/lines.

- [ ] **Step 3: Inspect schemas and serializers**

Read `lib/research/schemas.ts` and `lib/research/serializers.ts`; record:

```text
Zod coverage
input/output type split
date/file fields
numeric coercion
unknown key handling
schema/repository mismatch
```

Expected: list validation gaps or strong points.

- [ ] **Step 4: Produce data findings**

Use this format:

```text
[P1/P2] Data issue: <short title>
Evidence: <file_path>:<line_number>
Impact: <data integrity/query correctness/operability>
Remediation: <schema/repository/config change>
Verification: <unit test or route-level API smoke check>
```

---

### Task 5: Frontend/form/UI audit

**Files:**
- Read: `app/page.tsx`
- Read: `app/layout.tsx`
- Read: `components/features/submission/*.tsx`
- Read: `components/features/research-data/*.tsx`
- Read: `components/layout/*.tsx`
- Read: selected `components/ui/*.tsx` only when a feature uses it incorrectly

- [ ] **Step 1: Inspect page/layout composition**

Read:

```text
app/page.tsx
app/layout.tsx
components/layout/header.tsx
components/layout/footer.tsx
components/layout/action-sidebar.tsx
```

Record:

```text
server/client boundary
metadata
layout responsibility
responsive behavior
a11y landmarks
navigation actions
```

- [ ] **Step 2: Inspect submission form flow**

Read:

```text
components/features/submission/user-form.tsx
components/features/submission/form-ui.tsx
components/features/submission/step-progress.tsx
components/features/submission/de-tai-form.tsx
components/features/submission/bai-bao-form.tsx
```

Record:

```text
state ownership
react-hook-form usage
Zod/schema linkage
multi-step navigation correctness
file upload orchestration
submit behavior
duplication
component size/responsibility
```

- [ ] **Step 3: Inspect research table/export flow**

Read:

```text
components/features/research-data/research-table.tsx
components/features/research-data/data-table.tsx
components/features/research-data/excel-export-button.tsx
```

Record:

```text
data fetching pattern
loading/error states
empty state
filter/sort/pagination
export correctness
large dataset behavior
accessibility
```

- [ ] **Step 4: Produce frontend findings**

Use this format:

```text
[P1/P2/P3] Frontend issue: <short title>
Evidence: <file_path>:<line_number>
Principle: <single responsibility/accessibility/state boundary/testability>
Impact: <UX/correctness/maintenance>
Remediation: <specific component split or behavior fix>
Verification: <typecheck + browser path>
```

---

### Task 6: Security, reliability, and ops audit

**Files:**
- Read: `lib/config/env.ts`
- Read: `app/api/**/route.ts`
- Read: upload/file/storage related files
- Read: root config files

- [ ] **Step 1: Check env/config handling**

Read `lib/config/env.ts`; record:

```text
required variables
runtime validation
secret exposure risk
server/client separation
safe defaults
```

- [ ] **Step 2: Check auth/authorization assumptions**

Search API routes and UI actions for sensitive operations:

```text
POST|PUT|PATCH|DELETE|presign|download|export|research|files
```

Expected: identify if endpoints are public-by-default and what data/actions they expose.

- [ ] **Step 3: Check operational failure modes**

Look for:

```text
console.error only
missing request IDs/log context
large file/memory buffering
unbounded DB reads
lack of rate limiting for write/upload endpoints
missing health checks beyond shallow route
```

- [ ] **Step 4: Produce security/ops findings**

Use this format:

```text
[P0/P1/P2] Security/ops issue: <short title>
Evidence: <file_path>:<line_number>
Risk: <abuse/data exposure/outage/debuggability>
Remediation: <specific control>
Verification: <targeted API/manual test/build>
```

---

### Task 7: Verification and test gap audit

**Files:**
- Read: `package.json`
- Search: test files using `**/*.{test,spec}.{ts,tsx}`
- Search: Playwright/Cypress/Vitest/Jest config files

- [ ] **Step 1: Inventory automated checks**

Use Glob:

```text
**/*.{test,spec}.{ts,tsx}
**/{vitest,jest,playwright,cypress}.config.*
```

Expected: record available or missing test infrastructure.

- [ ] **Step 2: Run read-only verification commands**

Run:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

Expected: record pass/fail exactly. Do not fix failures in this audit.

- [ ] **Step 3: Map verification gaps to risk**

For each high-risk flow, define missing coverage:

```text
submission wizard happy path
submission validation failures
file upload presign
research list API
file download route
Excel export
layout/navigation smoke
```

- [ ] **Step 4: Produce verification findings**

Use this format:

```text
[P1/P2] Verification gap: <flow>
Evidence: <package.json/test inventory/command output>
Risk: regressions ship unnoticed.
Remediation: add <unit/API/e2e/manual checklist>.
Verification: new test command or browser path.
```

---

### Task 8: Remediation roadmap

**Files:**
- No app files modified.
- Output: conversation report, or save report only if user requests.

- [ ] **Step 1: Deduplicate findings**

Merge duplicate symptoms under root causes. Keep the strongest evidence and all affected files.

- [ ] **Step 2: Prioritize by severity and dependency order**

Use order:

```text
P0 security/data-loss blockers
P1 boundary/API/data correctness
P1 verification for critical flows
P2 component decomposition and UX reliability
P2/P3 tooling, polish, docs
```

- [ ] **Step 3: Convert to phases**

Produce phases:

```text
Phase 0: Stop-the-bleed risks
Phase 1: API/data contract hardening
Phase 2: Submission/upload reliability
Phase 3: Frontend structure and UX consistency
Phase 4: Verification/ops maturity
Phase 5: Dependency/tooling cleanup
```

Each phase must include:

```text
Goal
Tickets
Files likely touched
Risks
Verification gate
Definition of done
```

- [ ] **Step 4: Final report format**

Return audit report with these sections:

```text
Executive summary
System map
Top risks
Findings by layer
Remediation roadmap
Verification plan
Assumptions and non-goals
Recommended next step
```

Expected: every finding cites evidence as `file_path:line_number`.

---

## Self-review

- Spec coverage: covers architecture, backend/API, data, frontend, enterprise principles, verification, remediation roadmap, non-goals, and evidence requirements.
- Placeholder scan: no deferred placeholders; each task defines exact files, commands, expected notes, and output formats.
- Type consistency: audit is read-only; no implementation symbols or new runtime types are introduced.
- Scope check: single repo-wide audit is broad but produces a roadmap, not software changes; decomposition happens in the roadmap phases.
