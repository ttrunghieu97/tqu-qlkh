# Enterprise Audit Design

## Goal
Audit the current repository against enterprise-grade engineering principles and produce a full remediation roadmap, not code changes.

## Scope
- Include the application code under `app`, `components`, `lib`, `hooks`, root config files, and project scripts.
- Include API route handlers, MongoDB access, upload/storage flows, validation schemas, serializers, UI forms, tables, exports, layout, and configuration.
- Exclude `node_modules`, vendored/generated dependencies, `.claude`/`.agents` skill assets, and unrelated local artifacts.
- Treat the existing working tree as user-owned. Do not rewrite, discard, or commit changes unless explicitly requested.

## Audit dimensions
1. Architecture boundaries: separation of app routes, domain logic, repositories, schemas, serializers, UI components, and shared utilities.
2. Backend/API quality: route handler responsibility, request validation, response consistency, error handling, status codes, security assumptions, observability, and upload/file lifecycle.
3. Data layer: MongoDB connection management, repository API shape, schema integrity, serialization boundaries, indexing assumptions, and failure modes.
4. Frontend quality: component responsibility, form state, validation UX, table/export behavior, accessibility basics, responsive behavior, and app-layout consistency.
5. Enterprise principles: simplicity, testability, dependency direction, explicit contracts, least privilege, secure defaults, operational readiness, maintainability, and clear ownership.
6. Verification: typecheck, lint/build readiness, missing tests, manual UI paths, and high-risk areas needing regression coverage.

## Method
1. Inventory repo structure, scripts, dependencies, and active uncommitted changes.
2. Read high-signal files in each layer rather than scanning vendor content.
3. Identify violations with evidence using `file_path:line_number` references.
4. Classify each finding by severity:
   - P0: data loss, security exposure, production-blocking failure.
   - P1: major correctness, maintainability, or boundary issue likely to block scaling.
   - P2: medium-risk design debt or missing verification.
   - P3: polish, consistency, or low-risk cleanup.
5. Convert findings into remediation phases with order, dependencies, risk, and verification gates.

## Deliverable
Produce a written audit report in the conversation first. The report must include:
- Executive summary.
- System map.
- Findings grouped by layer.
- Severity and rationale per finding.
- Remediation roadmap with phases and ticket-sized tasks.
- Verification plan for each phase.
- Explicit non-goals and assumptions.

## Non-goals
- No code edits during audit.
- No dependency upgrades unless listed as roadmap items.
- No destructive git operations.
- No claims that UI behavior is verified unless the app is actually run and observed in browser.

## Success criteria
- Findings cite concrete repo evidence.
- Roadmap is actionable without being speculative.
- Recommendations are minimal, surgical, and tied to enterprise-grade principles.
- Existing user changes remain untouched.
