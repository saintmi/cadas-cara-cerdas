# CADAS Production Migration 0022 — Preflight and Acceptance Runbook

**Target:** existing Neon project `cadas-matematika`, default production branch, database `neondb`.  
**Migration:** `database/migrations/0022_app_trial_review_workflow.sql`.  
**Status:** prepared only; do not execute until the owner explicitly authorizes production schema mutation.

## Why this migration is required

The production ledger currently ends at `0021_media_generation_jobs`. The application main branch already contains code that references the Trial schema. In particular, `src/lib/app-db.ts` queries `cadas.package_trial_reviewers` inside every `withActor()` transaction. Production currently has no `package_trial_reviewers`, `package_trial_access`, or `package_trial_decisions` table and lacks the Trial columns on `cadas.package_versions`.

Deploying current main before applying migration 0022 is unsafe: authenticated application requests can fail at runtime.

## Preflight (read-only)

Run against the exact production project/branch/database:

```sql
SELECT version, description
FROM cadas.schema_migrations
ORDER BY version;

SELECT to_regclass('cadas.package_trial_reviewers') AS reviewers,
       to_regclass('cadas.package_trial_access') AS trial_access,
       to_regclass('cadas.package_trial_decisions') AS trial_decisions;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema='cadas'
  AND table_name='package_versions'
  AND column_name IN (
    'automated_audit_status',
    'automated_audit_evidence',
    'trial_safety_status',
    'trial_available_at'
  )
ORDER BY column_name;
```

Expected pre-migration state: ledger ends at 0021, all three `to_regclass` values are NULL, and the four Trial columns are absent. If the state differs, stop and reconcile; do not blindly rerun.

## Backup and execution gate

1. Confirm the target project, production branch, and database in the Neon console/API.
2. Create a fresh recoverable snapshot immediately before migration. Record snapshot ID, timestamp, project, branch and database.
3. Confirm snapshot completion and restore procedure. Do not rely on the older 7 December snapshot as the only recovery point.
4. Confirm migration 0022 has passed the repository's clean-PostgreSQL CI migration smoke test at the exact main commit.
5. Obtain explicit owner authorization for the production migration.
6. Apply migration 0022 once, using the repository's established migration runner and the production migration/owner role. Do not use the restricted runtime role.
7. Capture full execution output and stop on the first error. Do not continue to deployment after a partial failure.

## Post-migration verification

```sql
SELECT version, description
FROM cadas.schema_migrations
WHERE version='0022_app_trial_review_workflow';

SELECT to_regclass('cadas.package_trial_reviewers') AS reviewers,
       to_regclass('cadas.package_trial_access') AS trial_access,
       to_regclass('cadas.package_trial_decisions') AS trial_decisions;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema='cadas'
  AND table_name='package_versions'
  AND column_name IN (
    'automated_audit_status',
    'automated_audit_evidence',
    'trial_safety_status',
    'trial_available_at'
  )
ORDER BY column_name;

SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='cadas'
  AND c.relname IN (
    'package_trial_reviewers',
    'package_trial_access',
    'package_trial_decisions'
  )
ORDER BY c.relname;
```

Acceptance:
- Exactly one ledger row for 0022.
- All three tables exist.
- All four columns exist with expected types.
- RLS and FORCE RLS are enabled on all three new tables.
- Existing package/user/class/session/submission row counts are unchanged.
- No new database, branch, or persistent environment was created.

## Deployment gate

Only after all post-migration checks pass:
1. Recheck exact-head CI on the commit to deploy.
2. Deploy the already-linked Vercel project from the intended `main` SHA; do not create a new project.
3. Verify login, `/api/me`, catalog, assignments, learning session, checkpoint, submissions, and teacher submissions.
4. Verify Trial reviewer lookup and candidate listing with an assigned reviewer.
5. Confirm unauthorized accounts receive 401/403 and cannot access trial or assigned package media.
6. Record production deployment ID, SHA, health checks, and smoke-test evidence.

## Rollback posture

Migration 0022 is additive but changes the publication-status constraint, adds columns/tables/policies and tightens package-version update grants. Do not improvise a destructive down migration. If post-migration validation fails, stop deployment, retain logs, restore only through the approved Neon snapshot/recovery procedure, and reconcile data before any retry.

## Explicitly out of scope

- No production migration without owner authorization.
- No new Neon project/branch.
- No new Blob store or billing change.
- No MP4/YouTube/paid AI execution.
- No package publication or student-wide assignment during technical smoke tests.
