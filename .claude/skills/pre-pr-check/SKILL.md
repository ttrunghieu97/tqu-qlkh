---
name: pre-pr-check
description: Run high-value local PR checks for this HRMS monorepo. Use before creating PRs or after broad backend/frontend changes.
---

Run repo pre-PR checks using existing scripts only.

## When to use
- Before creating PR
- After backend contract changes
- After changes spanning API + web
- When user asks for local CI-style verification

## Steps
1. Inspect changed files with `git status` and `git diff --name-only`.
2. Pick smallest valid check set based on changed areas:
   - API-only: `npm run lint:api`, `npm --prefix apps/api run arch:check`, `npm --prefix apps/api run test`
   - Web-only: `npm run lint:web`, `npm --prefix apps/web run typecheck`
   - API + web or shared contract changes: `npm run lint`, `npm run build`, `npm run client:verify`
3. If API contract changed, also run `npm run client:generate` then `npm run client:verify`.
4. Report pass/fail with exact failing command and next fix target.

## Guardrails
- Reuse repo scripts from root/app package.json.
- Do not push, commit, or create PR.
- Prefer smallest check set that still covers changed surface.
