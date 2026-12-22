# CADAS App — Finalization Roadmap Addendum
**Date:** 2026-12-20  
**Repository:** saintmi/cadas-cara-cerdas  
**Execution branch:** `fix/cadas-p0-runtime-schema-gate-2026-12-20`  
**Scope:** parallel finalization with the CADAS video-production repository.

## 1. Latest CI evidence
App workflow run [#986](https://github.com/saintmi/cadas-cara-cerdas/actions/runs/50639245977) completed **4/4 PASS**:
- `learning-intelligence`
- `validate` (typecheck, disposable PostgreSQL migrations, RLS, auth, browser checks, production build)
- `learning-http-api`
- `learning-browser-e2e`

The run verifies the current app branch's existing technical checks. It does not close the same-artifact integration gap described below.

## 2. Confirmed lifecycle coverage
Existing HTTP and browser tests cover role-scoped assignment access, draft-package denial, idempotent/concurrent session creation, resume, checkpoint save/restore, response validation, concurrent answer/event writes, evaluator scoring, teacher review/follow-up/correction, completion, mastery reporting, offline checkpoint recovery and multi-role browser journeys.

The registration test separately proves object read-back bytes match the registered SHA-256 and rejects mismatched bytes before database writes.

## 3. Remaining P0/P1 integration gate
The tests above are separate proofs. The missing end-to-end scenario must bind one exact artifact and hash across:
1. controlled HTML upload to disposable object storage;
2. object read-back and SHA-256 verification;
3. package registration using that exact hash;
4. teacher assignment of the registered package;
5. student iframe launch and content identity verification;
6. student progress/checkpoint write and resume;
7. teacher review of the resulting submission;
8. rejection of altered bytes or a mismatched hash at every applicable boundary.

Use disposable PostgreSQL, controlled object storage and test identities only. Do not use production Blob or production Neon for this test. Persist evidence (artifact hash, test output and lifecycle trace) as CI artifacts.

## 4. Production compatibility hold
Migration `0022_app_trial_review_workflow.sql` remains unapplied in production. Production schema lacks the trial-review columns/tables required by current `withActor()` runtime queries. Therefore:
- do not deploy a build requiring migration 0022 before the migration has been reviewed and explicitly approved;
- do not apply migration 0022 to production without explicit owner approval and a verified backup/rollback plan;
- no production DB mutation or deployment is part of this addendum.

## 5. Parallel finalization plan
| Lane | Work | Exit evidence |
|---|---|---|
| App integration | Build the same-artifact SHA-256 end-to-end lifecycle test | CI proves upload → register → assign → launch → progress/resume → teacher review with one hash |
| Content pipeline | Continue G05/G06R candidate QA and expand the next chapter only with canonical item/exposure contract | Academic review record + structural audit + exact-head CI |
| HTML package | Generate canonical student HTML and teacher package from pinned approved source | Manifest, source revision, SHA-256, no teacher-key leakage |
| Trial | Trial same immutable package with at least two teachers and two students | Recorded feedback, workload, grading and recovery evidence |
| Release | Resolve migration compatibility and security/access gates; obtain owner release decision | Approved migration/deployment record and verified release |
| Media | Generate narration/video/thumbnail/YouTube package after HTML source approval | QA evidence; media does not block HTML release |

## 6. Release policy
- HTML is the primary learning deliverable; video/audio are supporting channels.
- No package is release-ready merely because it builds or CI passes.
- Candidate content requires academic review; technical correctness does not imply academic approval.
- Student and teacher materials must remain separated.
- Trial evidence must reference the exact package hash. Rebuilds that change bytes require a new hash and repeat of affected gates.
- Keep PR #20 open and unmerged until the exact-artifact test and all required reviews/checks are complete. Do not merge or deploy without the owner's explicit authorization.

**Status:** latest observed App CI is green (4/4); same-artifact integration, production migration compatibility, academic review, trial and release remain open.


## 7. Session-launch artifact identity contract test
- Added `api-handlers/learning/session.test.ts`.
- The focused handler test uses a controlled student identity and mocked database reads to verify the authorized session-launch response preserves the stored `content_uri` and exact `content_sha256`, alongside the existing resume draft state.
- This closes the launch-response identity contract at the handler unit-test level. It does **not** prove the complete upload/register/assignment/player/progress/review chain against one real disposable object-storage artifact; that remains the integration gate in Section 3.
- The new test is committed and awaits exact-head CI. Do not claim it passed until the workflow completes.


## 8. Latest parallel CI checkpoint
- App run #987 / `50639681049` completed **4/4 PASS** for the prior finalization-roadmap commit.
- The new session-launch artifact identity test is included in exact-head run #988 / `50640135785`; the run is still queued/in progress at this update. Do not claim the new test passed until all jobs complete.
- Video run #2194 / `50639676130` completed **7/7 PASS** before the G06R-M04 source/audit additions. Video run #2199 / `50640117237` is the exact-head CI for the new G06R-M04 audit and remains queued/in progress.
- Both PRs remain open and unmerged. No production migration or deployment.
