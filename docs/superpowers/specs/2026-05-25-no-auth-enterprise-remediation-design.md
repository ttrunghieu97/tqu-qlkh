# No-Auth Enterprise Remediation Design

## Goal
Implement enterprise-grade hardening and refactoring while keeping the application fully public and skipping browser/manual UI verification.

## Decisions
- Do not add authentication, authorization, session checks, shared secrets, or admin tokens.
- Keep public access to submission, research data, file download, and archive endpoints.
- Do not run browser verification. Use automated checks only.
- Preserve existing data compatibility where possible.
- Keep changes surgical and avoid unrelated redesign.

## Scope
1. API/data hardening: consistent validation, safer query parsing, stable errors, and typed response helpers where useful.
2. Upload hardening: reduce raw error exposure, verify uploaded R2 objects before saving references when practical, and keep file metadata consistent.
3. File cleanup safety: reduce accidental deletion risk without requiring auth or breaking existing records.
4. Frontend refactor: split oversized submission/table/export logic into focused modules and share mapping logic between table and export.
5. Verification/tooling: add unit tests for pure logic and run `pnpm typecheck`, `pnpm lint`, `pnpm build`, and test command if added.
6. Documentation/config cleanup: remove credential-like README example and align safe tooling config if low risk.

## Non-goals
- No auth of any kind.
- No browser verification.
- No dependency upgrade that requires migration work unless needed for checks.
- No destructive DB/storage migration.
- No generated client/TanStack migration in this pass.

## Architecture
- Keep route handlers thin: parse input, call service, return stable JSON or stream response.
- Keep DB logic in `lib/research/repository.ts` and query orchestration in service modules.
- Extract pure frontend transforms into `lib/research` so both UI and export consume the same data shape.
- Extract submission wizard/upload/validation helpers only where they reduce file size and test risk.
- Use unit tests for pure modules because browser verification is explicitly skipped.

## Verification
- Required: `pnpm typecheck`.
- Required: `pnpm lint`.
- Required: `pnpm build`.
- Required if tests are added: `pnpm test` or exact test script.
- Explicitly do not claim UI/browser behavior has been manually verified.

## Success criteria
- Public behavior remains public.
- API errors no longer expose raw internals where avoidable.
- Upload references are safer and cleanup is less destructive.
- Table/export use shared mapping logic.
- Large files are reduced or responsibility boundaries improved.
- Automated checks pass or failures are reported exactly.
