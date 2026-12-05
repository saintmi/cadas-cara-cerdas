# CADAS Preview Readiness Plan — Vercel Hobby

Status: approved for execution  
Branch: `plan/hobby-preview-readiness`  
Baseline commit: `a4534604633776301efe84a77f05da6c079c15bb`

## Decisions

- First deployment target: Vercel Preview only.
- Validation scope: all implemented product features and all roles (admin, teacher, student, guardian).
- Change management: isolated branch and pull request; do not modify `main` or the custom production domain during the first validation cycle.
- Hosting spend: no paid hosting upgrade before stakeholder validation and an explicit decision.
- Existing Neon project/branch/database, Blob store, GitHub repository, and domain are retained. No new database or project is to be created.

## Verified baseline

- Repository: `saintmi/cadas-cara-cerdas`, branch `main`.
- Baseline commit: `a4534604633776301efe84a77f05da6c079c15bb`.
- Vercel project: `cadas-cara-cerdas`, framework Vite.
- API handler files: 24.
- Latest observed production deployment: ERROR, code `exceeded_serverless_functions_per_deployment`; Hobby deployment limit is 12 Serverless Functions.
- Baseline local checks in the Vercel sandbox: `npm run typecheck` PASS; `npm test` PASS (1 file, 4 tests); `npm run build` PASS.
- Prior CI run #186 was reported green; rerun CI on the implementation branch before accepting changes.
- The sandbox checkout has no configured Git remote; branch creation is performed against GitHub directly. Do not assume local commits are pushed.

## Work phases

### 0. Baseline and safeguards
- Inventory all API routes, method contracts, body parsing, authentication, role checks, upload limits, database access, and frontend route usage.
- Verify Vercel environment variable *names and scopes* without exposing secret values.
- Verify existing Neon migration state and Blob linkage; never create a replacement database or branch.
- Keep all changes on this branch; preserve a clean, reviewable diff.

### 1. Hobby function-limit remediation
- Design a consolidation that produces no more than 12 deployed functions.
- Preserve every public API URL, HTTP method, request/response shape, query parameter, authentication behavior, authorization boundary, and status code.
- Preserve Better Auth raw-body behavior and the package upload 4 MB limit.
- Add route-dispatch and body-parsing regression tests before changing production route layout.
- Reject any consolidation that cannot demonstrate route parity.

### 2. Preview deployment
- Validate lockfile reproducibility using the repository's CI Node version and `npm ci`.
- Run typecheck, unit tests, clean-Postgres migration smoke test, learning-flow smoke test, Better Auth login-flow tests, dependency audits, and production build.
- Deploy to Vercel Preview only; do not alias or promote to the custom production domain.
- Confirm deployment READY and test public health/auth endpoints without leaking configuration.

### 3. Full product integration validation
- Admin: sign-in, staff/student provisioning, classes, teacher assignment, competency/catalog management.
- Teacher: assigned-class scope, package upload/review/publish, assignment, submissions, review, mastery decision.
- Student: sign-in, assigned package access, HTML player, event capture, answer submission, resume/progress persistence.
- Guardian: only linked child visibility and progress.
- Storage: Blob upload/retrieval and database metadata/hash consistency.
- Verify browser refresh, interrupted connection/recovery, desktop and mobile layouts.

### 4. Security and regression
- Test unauthenticated access, role escalation, cross-class and cross-student ID tampering, guardian-child isolation, and teacher assignment scoping.
- Test HTML iframe sandbox and upload validation.
- Require zero critical/high unresolved defects and no regression in existing tests.

### 5. Stakeholder demo readiness
- Prepare safe demo accounts and seeded non-sensitive demo data for all roles.
- Produce a repeatable end-to-end demo script and evidence checklist.
- Do not use real student personal data in public preview demonstrations.
- Present limitations honestly; Hobby preview is not approval for permanent commercial operation.

### 6. Hosting decision
- Only after Preview validation and stakeholder acceptance, compare the actual operating requirements and cost.
- No Vercel Pro purchase, domain migration, production alias switch, or hosting migration without explicit approval.

## Acceptance gates

1. Function count <= 12 and all route-parity tests pass.
2. CI passes on the branch, including clean database, auth, learning flow, audits, and build.
3. Vercel Preview deployment is READY and Preview endpoint smoke tests pass.
4. All four roles complete their intended end-to-end workflows.
5. Authorization/isolation tests pass; no critical/high unresolved security issue.
6. No loss of learning progress or submission evidence in recovery tests.
7. Stakeholder demo can be repeated successfully from a clean demo state.

A successful build or READY deployment alone is not sufficient to declare CADAS ready.


## Execution addendum — 5 December 2026

### Actual implementation result
- Work is continuing on the existing `plan/hobby-preview-readiness` branch and PR #1 only. No additional branch is authorized or required.
- The deployment currently uses one Vercel catch-all function (`api/dispatch.ts`) for the existing logical routes. The logical route inventory is 23 named handlers plus the Better Auth wildcard route; the original public URL paths remain the contract.
- CI run #47458829217 on commit `ce28fa0343425236ccb2ae413d8c99ec02f57b27` passed all recorded jobs: typecheck, Better Auth schema generation, clean PostgreSQL migrations, learning/mastery backtest, Better Auth login tests, dependency audits, unit tests, and production build.
- CI success and Preview READY do not prove browser E2E acceptance. Route parity and role-isolation still require runtime evidence.

### Gate 1 hardening additions
- Router tests explicitly enumerate all 24 logical route entries.
- Dispatcher rewrite restoration is tested for original path and repeated query parameters.
- JSON parsing tests cover malformed input, normal request limits, and the 4 MiB package upload boundary.
- Preview smoke tests must still exercise the actual deployed endpoint for each method/role family, including Better Auth raw-body requests and unknown paths.

### Gate 2 safety boundary
- Do not create a demo super-admin or other demo identities automatically.
- First confirm Preview environment variables point only to the existing intended non-production resources and that no production database/domain is involved.
- Owner must perform or explicitly authorize the private super-admin bootstrap. Credentials must never enter Git, logs, chat, or browser-visible configuration.
- Verify admin/teacher/student/guardian workflows and cross-class/cross-student/guardian-link denial with synthetic data before acceptance.


## Runtime isolation finding — 5 December 2026

### CI status
- Latest branch CI run: [#47462005796](https://github.com/saintmi/cadas-cara-cerdas/actions/runs/47462005796) — all steps completed successfully, including typecheck, Better Auth schema generation, clean PostgreSQL migrations, learning/mastery backtest, student/adult login tests, dependency audits, unit tests, and production build.
- Latest Vercel Preview for commit `a5784d1ba4ca9e84208baef54048103b07a25f87`: READY at `https://cadas-cara-cerdas-fyjddzuzv-appmi.vercel.app`.
- Preview readiness is a deployment/build status only; it is not a safe-to-write test environment.

### Critical environment configuration finding
Metadata-only inspection of Vercel project environment variables (values of sensitive variables were not retrieved) found:
- `DATABASE_URL` targets both Production and Preview; its comment explicitly identifies it as the production Neon PostgreSQL connection.
- `BETTER_AUTH_URL` and `BETTER_AUTH_TRUSTED_ORIGINS` target both Production and Preview but contain only the production canonical origin(s).
- `BLOB_READ_WRITE_TOKEN` targets Production, Preview, and Development and is associated with one Blob store.
- `CADAS_PROVISIONING_SECRET` targets both Production and Preview.
- No branch-specific Preview overrides exist for `plan/hobby-preview-readiness`.
- Read-only Neon project inventory for `cadas-matematika` found only the default `main` branch; no existing isolated staging branch was available.

### Safety decision / blocked work
- **STOP all Preview workflows that write to PostgreSQL or Blob**: no super-admin bootstrap, account creation, class/student creation, package upload/publish, assignment, submissions, or progress writes.
- Do not retrieve or print any secret values in chat or logs.
- Do not change Production variables, production aliases/domains, or production data.
- Do not create a new Neon branch, database, Blob store, or Git branch without explicit owner approval.
- Before Gate 2 can proceed, the owner must decide whether to authorize a dedicated non-production data target and matching Preview-only environment overrides, or provide an already existing isolated target. The Preview auth URL/trusted origins must also be made compatible with the Preview hostname.
- Public, non-mutating HTTP smoke tests may be run separately, but no authenticated write tests are safe under the current shared configuration.

**Gate 2 status: BLOCKED — Preview data isolation not established.** CI remains green; this finding does not invalidate CI results, but it prevents claiming end-to-end application readiness.


## Product-owner direction update — 5 December 2026

The owner has clarified and confirmed the execution order: **finish the application first; rebuild/revise HTML learning packages afterward to fit the finished application and its frozen Learning Player contract.**

- Existing HTML is a content reference (approximately 90% useful), not the architecture or application acceptance baseline.
- Complete the app's auth, roles, admin access, class/staff/student/guardian operations, package lifecycle, assignments, sessions, progress, submissions, teacher review, mastery decisions, audit trail, and security.
- Validate those flows first with synthetic packages and synthetic data. Do not block application architecture on legacy HTML defects.
- Freeze the HTML Player/API contract only after application E2E tests pass.
- Then rebuild H01 from its existing academic content, conforming to the frozen contract, and run academic item-level plus full integration backtests.
- Expand content production only after the H01 pilot passes.
- Initial owner super-admin access must use the controlled `scripts/bootstrap-admin.ts` flow. It requires owner-provided credentials and provisioning secret through a private execution environment; never place them in Git, chat, logs, or client code.
- The current Preview database/Blob isolation blocker remains in force. No authenticated write test or admin bootstrap is allowed against Preview until it points to isolated non-production resources.

**Updated acceptance order:** Application E2E PASS → Player/API contract freeze → H01 rebuild → academic and integration backtest PASS → content scale-up.


---

# OWNER-MANDATED ARCHITECTURE POLICY — ONE DATABASE BRANCH, ONE REPOSITORY BRANCH

**Explicitly approved by the product owner on 5 December 2026. Binding and immutable unless the owner issues a new explicit written decision.**

## Fixed topology
1. **Neon:** exactly one branch, the existing production `main` branch in project `cadas-matematika`. No staging/test/preview/temporary/migration/query-tuning branches and no second database.
2. **GitHub:** exactly one long-lived repository branch, `main`. No feature/fix/release/staging/hotfix/experiment branches. Consolidate the current working branch into `main`, verify the result, then retire the obsolete working branch and PR. All later changes go directly to `main` after validation.
3. **Vercel:** Production is the only persistent application environment. Preview may be used only for builds and non-mutating public checks; it must not write to the shared Production database or Blob.
4. **No hidden parallel environment:** do not introduce another persistent DB, branch, Blob store, or environment as a workaround.

## Production release procedure
- Finish app implementation and synthetic-fixture tests locally/CI first.
- Inspect production schema, migration ledger, database identity, auth configuration, Blob configuration, and backup/recovery options before any write.
- Review every migration in order, verify checksums and preflight, then apply only the reviewed migration sequence to the sole Production branch during a controlled window.
- Do not use Neon migration/query-tuning tools that create temporary branches. Use local/CI disposable PostgreSQL for rehearsal, and direct controlled application to the single production branch after the gates pass.
- Do not truncate/reset production or delete existing data to clear test failures.
- Bootstrap the first owner Super Admin with `scripts/bootstrap-admin.ts` through a private execution channel. Credentials and `CADAS_PROVISIONING_SECRET` must never be sent in chat, committed, logged, or exposed client-side.
- Test the real Production Admin sign-in and role resolution only after migration and security preflight pass.
- Synthetic production tests must be explicitly tagged and uniquely identifiable. Remove only records whose test ownership is verified; preserve the owner Super Admin and all non-test records.
- A CI pass or Vercel READY state is not equivalent to production acceptance. Capture actual authenticated E2E evidence before declaring the app ready.

## Supersedes prior instructions
This policy replaces the earlier runtime-isolation recommendation to create a separate Neon branch/database and the former blanket prohibition on Production migration/bootstrap. The historical finding that Preview shares Production resources remains true; therefore Preview is read-only for mutating workflows. The application-first sequence remains unchanged: complete the application, test it with synthetic fixtures, freeze the Player contract, then rebuild H01 HTML and perform academic/integration backtests.

**Enforcement:** if a future document, developer, agent, script, or automation proposes a second database branch or repository branch, it must be rejected unless the product owner explicitly changes this policy.


## Production database baseline — read-only verification, 5 December 2026
- Sole Neon project/branch/database: `cadas-matematika` / `main` / `neondb` (PostgreSQL 18).
- Existing schema contains 34 application tables: 29 `cadas` + 5 `auth`.
- Existing migration ledger: CADAS `0001`, `0003`–`0007`; Better Auth `0002`. No assumption of an empty database is permitted.
- PostgreSQL table statistics show seed/reference rows in academic levels (6), programs (1), and subjects (1); other app/auth tables currently estimate zero rows. Statistics are approximate and are not a substitute for exact pre-migration checks.
- No schema migration or data write was performed during this inventory. The CI smoke test separately validates the migration set against clean disposable PostgreSQL.
- Before any Production write, re-check exact row counts for the affected tables, verify migration ledger and constraints, and ensure recoverability.


### Preview credential isolation applied
On 5 December 2026, Vercel target scope for the following variables was changed from Production+Preview (and in one case Development) to **Production only**: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `BETTER_AUTH_SECRET`, `CADAS_PROVISIONING_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, and `CADAS_STUDENT_EMAIL_DOMAIN`. No secret values were read or changed. This prevents new Preview deployments from inheriting persistent Production credentials. Existing Preview deployment snapshots must be treated as potentially still holding their old environment and must not be used for authenticated writes.
