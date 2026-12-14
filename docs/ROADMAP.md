# CADAS Unified Platform — Master Roadmap

**Document role:** Single authoritative roadmap for the integrated CADAS platform across `cadas-video-production` and `cadas-cara-cerdas`.  
**Home repository:** `saintmi/cadas-cara-cerdas` (main application / Les CADAS product).  
**Production repository:** `saintmi/cadas-video-production` (academic content, material generation, video/audio/HTML production and QA).  
**Status:** ACTIVE EXECUTION — Phase 0 complete; Phase 1 production CI green; G04 academic/external/media release gates remain open.
**Last verified:** 2026-12-14 (UTC).  
**Date:** 2026-12-14  
**Application baseline:** `f47c4b9e9b9558cfc3b7505cd6818973fa0f3bb0`  
**Production baseline:** `3683242033584fe5d0c6fd98b51fdf5589527b48`  
**Branch policy:** `main` is the working integration branch in each repository. Do not create parallel long-lived branches or parallel roadmaps.  
**Primary product outcome:** Les CADAS runs as one learning application in `cadas-cara-cerdas`, consuming validated learning materials produced by `cadas-video-production`.

---

## 0. Authority, ownership, and interpretation

### 0.1 This is the only program-level roadmap

This file is the single source of truth for the revision program that spans both repositories. It governs:

- scope, sequencing, dependencies, phase gates, blockers, and acceptance criteria;
- which repository owns each capability;
- when the production database may be consolidated into the application database;
- the order in which HTML, assessment, player, and learning operations may be integrated;
- current evidence, implementation status, and next authorized work.

No second master roadmap may be created in `cadas-video-production` or elsewhere. The production repository may retain production workflow documents, academic standards, per-chapter source dossiers, QA specifications, and implementation references. Those are domain references, not competing program roadmaps.

When a production document contains a task that affects the application, it must be represented in this roadmap before implementation. When a detailed technical contract is needed, this roadmap links to it and states which repository owns its implementation.

### 0.2 Product and domain ownership

The two repositories remain separate engineering workspaces, but they are parts of one product.

**`cadas-video-production` owns the academic and production source:**

- curriculum and session planning within the scope of the relevant canonical planning documents;
- chapter-level raw materials, thematic concepts, source references, and academic decisions;
- production specifications and the approved structure of learning materials;
- generation of video, audio, HTML, questions, checkpoints, hints, examples, and supporting assets;
- production manifests, source revisions, QA evidence, approval evidence, and release artifacts;
- the academic assessment and evaluator governance that defines what the learning product must measure.

**`cadas-cara-cerdas` owns the final Les CADAS learning application:**

- application identity and access, students, teachers, guardians, and administrators;
- academic catalog, classes, schedules, assignments, and learner-facing product experience;
- the eventual canonical learning-package runtime and HTML player;
- the eventual operational assessment, submission, teacher-review, mastery, and progress services;
- the final unified database after the consolidation gate;
- production integration APIs and the security boundary between production services and learners.

The application must implement the academic and assessment requirements proven by production materials. The production repository must not weaken or redefine those requirements merely to fit an existing application limitation.

### 0.3 Source-of-truth hierarchy

1. This roadmap controls cross-repository sequencing, scope, gates, and decisions.
2. The canonical academic source for a subject/program controls its curriculum, content, and session allocation.
3. The chapter's `references.md`, `raw-materials.md`, and `thematic-concept.md` control its approved source and learning design.
4. `production/standards/PRODUCTION-WORKFLOW.md` and `production/standards/VIDEO-FACTORY-QA.md` control production execution and production QA.
5. Production assessment/evaluator governance controls academic measurement principles and rubric expectations.
6. The application repository controls application implementation, authentication, API, authorization, and runtime security, provided these do not contradict the approved academic requirements.
7. The final HTML package and its validated manifest are the concrete acceptance input for the later application/player/assessment integration.

If a conflict appears, stop the dependent task, record the conflict here, and resolve it explicitly. Do not silently choose a third interpretation.

### 0.4 Non-negotiable execution rules

1. Read this roadmap and the linked domain references before starting a task.
2. Verify current code, artifacts, data, CI, and deployed service before changing anything.
3. Do not recreate an existing capability until its implementation and tests have been inspected.
4. Do not begin deferred HTML/player/assessment/database-consolidation implementation ahead of its gate.
5. Do not alter academic scope, session allocation, answer standards, accepted methods, or rubric semantics to make an application test pass.
6. Never place answer keys, private rubrics, evaluator instructions, privileged tokens, or database credentials in student HTML or browser-accessible assets.
7. Do not run migrations against a live database as part of CI.
8. Do not create a new Neon project/database or replace the already identified CADAS application Neon project.
9. Do not merge the production database into the application database until the final HTML package has passed the defined completion and validity gate in Phase 2.
10. A green CI, successful HTML render, successful upload, or populated database is not by itself proof of academic validity or release readiness.
11. Mark PASS only when all stated criteria and their evidence are present.
12. Keep changes focused. No unrelated OCR, documentation expansion, voice-studio documentation, or speculative subsystem work unless required by an explicit acceptance criterion.

---

## 1. Final target architecture

### 1.1 Product outcome

The final user-facing product is the Les CADAS application in `cadas-cara-cerdas`. A teacher or administrator assigns a validated package; a student opens it through the application, completes the intended learning flow, and the application records evidence and evaluates it according to the approved CADAS academic standard.

`cadas-video-production` remains the upstream academic and material production system. It creates and validates the content that the application consumes. It is not a second learner-facing application.

### 1.2 Database transition is deliberately delayed

The production database and its current migration model must remain available for the production trial until the final HTML materials are complete and valid. The application database must not be reshaped prematurely around an unfinalized HTML contract.

**Current trial state:**

- Keep the existing production-side database/migration workflow intact for the production trial.
- Do not apply the seven production migrations to the CADAS application Neon database.
- Do not merge production tables, assessment tables, HTML tables, or data into the application database yet.
- Do not delete or rewrite production-side migration history during the trial.
- Continue to treat the production-side schema as provisional operational storage for production work, not yet as the final unified learning database.
- Confirm the actual persistence target and migration state before any future export or migration. The current production migration policy states migrations 0001–0007 have been replayed in disposable CI PostgreSQL and not applied to a persistent database; do not assume a persistent production database exists solely because migration files exist.

**Consolidation target after Phase 2 passes:**

- One existing Neon project/database: `cadas-matematika / neondb / main`.
- The application repository becomes the sole owner of the unified schema and migration history.
- Production data and required production-control capabilities are mapped and migrated into the application database only after schema comparison, data mapping, backup, migration rehearsal, and explicit release approval.
- Do not create a second Neon project, database, or branch for the unified platform.
- After consolidation, `cadas-video-production` accesses application-owned production APIs; it must not connect directly to Neon using its own database credentials.

The migration is a planned phase transition, not a current task.

### 1.3 Academic and assessment authority

The assessment and evaluator governance from `cadas-video-production` is the required academic baseline. The application must eventually support, where relevant:

- final-answer correctness;
- validity of working and intermediate steps;
- conceptual reasoning;
- method selection and method mastery;
- efficiency/fluency where the learning objective requires it;
- communication and explanation;
- retention when measured over time;
- approved partial credit;
- accepted alternative methods;
- confidence, unsupported-case detection, and `needs_review`;
- teacher adjudication with attributable, versioned history.

Do not reduce all performance to one opaque score. A correct final answer does not automatically prove a valid method; an incorrect final answer does not invalidate every preceding step. AI critique is not proof of mathematical correctness. The approved rubric and server-side evaluator determine scoring. Uncertainty must be routed to teacher review rather than guessed.

**Timing rule:** the application assessment/player implementation is deferred until the final HTML and its assessment contract have been completed and validated in Phase 2. Existing application assessment code remains in place during the trial; it is not declared the final target merely because it currently exists.

### 1.4 HTML and player authority

The final HTML produced and validated in `cadas-video-production` is the reference implementation input for the application integration. Preserve its approved learning design, theme, instructional sequence, media, question types, checkpoints, hints, and feedback.

The application must eventually provide the authenticated runtime around that content:

- learner identity and assignment context;
- immutable package/version identity;
- isolated HTML execution;
- validated message bridge;
- server-confirmed progress and submission;
- resume and duplicate-event handling;
- private assessment access on the server only;
- teacher review and mastery integration.

The HTML must not own authoritative identity, grades, answer keys, or long-term learner records. Local draft support may be allowed by the final contract, but server-confirmed records remain authoritative.

---

## 2. Audited baseline and current status

### 2.1 Repository baselines

| Repository | Baseline commit | Current role |
|---|---|---|
| `cadas-cara-cerdas` | `f47c4b9e9b9558cfc3b7505cd6818973fa0f3bb0` | Main application and final product |
| `cadas-video-production` | `ea9bfb43ddf7b543456e26c281c1b2bce209dc36` | Academic source and production system |

### 2.2 Current CI and production evidence (2026-12-14)

- Application main remains on the previously verified baseline; no application implementation or database changes were made in this continuation.
- Production main: `aee4e8074f8b7fd5cba29d914f76b12de5045011` (adds the nine-chapter independent external-audit prompt).
- Production CI run #1145: **SUCCESS**, all five jobs PASS (`verify`, `database-migration-smoke`, `api-container-smoke`, `renderer-container-smoke`, `player-browser-smoke`). [Exact run #1145](https://github.com/saintmi/cadas-video-production/actions/runs/49247985434).
- Run #1145 retained artifacts: G04 pilot preflight, nine generated student HTML files, YouTube sample, and M01 animated visual QA.
- The G04 preflight result is `PASS_WITH_RELEASE_GATES_OPEN`, not release PASS. Structural checks report 9 chapters / 48 sessions / 36 online / 12 manual. The preflight records academic review PENDING, external audit NOT_RUN, owner review INVALIDATED_BY_RAW_THEME_SESSION_REVISION, and zero verified YouTube publication records for all chapters.
- The HTML artifact contains nine chapter previews and exactly 36 online session cards with guided, independent, and transfer response fields. All nine remain explicitly marked `DRAFT PREVIEW — NOT FOR STUDENT RELEASE`; no verified YouTube embeds/publication records are present.
- CI success proves technical checks at this commit only. It does not prove final media, external academic approval, owner approval, measured learner timing, or release readiness.

References:
- [Application CI](https://github.com/saintmi/cadas-cara-cerdas/actions)
- [Production CI #1145](https://github.com/saintmi/cadas-video-production/actions/runs/49247985434)
- [Production main](https://github.com/saintmi/cadas-video-production/commits/main)
- [G04 external audit prompt for all nine chapters](https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/G04-EXTERNAL-AUDIT-PROMPT.md)

### 2.3 Known current capabilities

The application repository already contains:
- Better Auth and application user/role flows;
- class, assignment, package, learning session, event, submission, teacher review, and mastery API areas;
- private assessment rubric and evaluator database foundations;
- RLS and restricted runtime-role tests;
- generated HTML validation and browser/player smoke tests.

The production repository already contains:
- curriculum/chapter source and production workflow;
- video/audio/HTML generation and validation;
- production manifests and asset records;
- validation, render job, approval, artifact, release, and outbox migration definitions;
- HTML player and assessment/evaluator governance contracts;
- G04-specific production and privacy backtests.

These are existing foundations, not proof that the final end-to-end application flow is complete.

### 2.4 Current integration gaps

1. The two repositories do not yet share one final, validated learning-package contract.
2. Production manifest and application learning manifest still need an explicit adapter tested against the final package.
3. The current G04 HTML is a validated draft preview, not a final approved package.
4. External academic audit and refreshed owner review are pending for G04-M01–M09.
5. Real video/audio assets, media QA, verified publication records, and exact final HTML bindings are absent from the current preflight evidence.
6. The application assessment implementation has not yet been proven against the final production HTML's actual question, method, rubric, and evaluator requirements.
7. Database consolidation and live migration remain deferred.

---

## 3. Phase roadmap and hard gates

The phases below are sequential where a dependency is stated. Independent production work may continue within its own approved scope, but no downstream integration may bypass a gate.

### Phase 0 — Establish this roadmap as the sole authority

**Owner:** `cadas-cara-cerdas`  
**Status:** PASS — roadmap and documentation pointers are established.

Tasks:
- P0.1 Create this master roadmap in the application repository.
- P0.2 Update application README and documentation pointer to identify this repository as the program roadmap home.
- P0.3 Ensure production repository references this roadmap rather than maintaining a competing cross-repository roadmap.
- P0.4 Record the agreed database deferral and HTML-first sequencing rule.

Acceptance:
- One canonical roadmap exists in the application repository.
- Application and production documentation point to it for cross-repository work.
- No implementation or migration is accidentally authorized by the documentation move itself.

### Phase 1 — Finish and stabilize production HTML materials

**Owner:** `cadas-video-production`  
**Status:** ACTIVE — technical CI is green; G04 release/academic/media gates remain open  
**Application changes:** no HTML/player/assessment integration implementation in this phase.

Tasks:
- P1.1–P1.3 RESOLVED: diagnose production CI regressions and reach full main-head CI PASS at run #1145 / commit `ea9bfb43ddf7b543456e26c281c1b2bce209dc36`. Fixes retained strict source-map, privacy, and workload validation; no release gate was weakened.
- P1.4 Complete the approved HTML materials and media for the current pilot scope, starting with the already audited G04 scope.
- P1.5 Preserve the chapter source dossiers and the audited curriculum/session allocation. Do not regenerate or rewrite already accepted material without a recorded reason.
- P1.6 Validate HTML completeness, interaction behavior, question IDs, response types, checkpoints, media mapping, and alignment with the relevant raw materials and thematic concepts.
- P1.7 Validate the student/teacher boundary: student HTML and public assets contain no private answer keys, teacher-only rubric, or evaluator instructions.
- P1.8 Bind all final outputs to immutable source, manifest, asset, and validation hashes.
- P1.9 Record unresolved academic/production issues as explicit blockers. Do not label an incomplete package final.

Required evidence:
- exact main-head CI run with every required job PASS;
- final HTML artifact for every in-scope session;
- HTML validator and browser acceptance evidence;
- question/checkpoint/response-type completeness report;
- source-to-output traceability;
- student/teacher privacy inspection;
- final asset and media validation;
- academic and owner approvals bound to exact hashes.

**Phase 1 exit gate — HTML FINAL AND VALID:**
All in-scope HTML packages are complete, render correctly, pass automated and browser validation, preserve the approved academic design, pass the student/private-data boundary, and have traceable source/asset/approval evidence. No material may be called final based on a successful file build alone.

### Phase 2 — Freeze the learning-package and assessment contract from final HTML

**Owner:** joint specification; production defines academic semantics, application defines runtime implementation  
**Status:** BLOCKED until Phase 1 exit gate

Tasks:
- P2.1 Extract the actual package structure and metadata from final HTML and its production manifest.
- P2.2 Define stable package, package-version, subject, grade, program, chapter, session, competency, objective, activity, question, checkpoint, and asset identifiers.
- P2.3 Define the adapter from production manifest to the application learning-package contract. Keep production-render metadata distinct from learner-runtime metadata.
- P2.4 Define all actual response types and payload schemas used by final HTML.
- P2.5 Define the private assessment payload for each assessable question: correct answer or accepted answer set, approved methods, step rules, rubric dimensions, weights, partial-credit rules, tolerance, and evaluator version where applicable.
- P2.6 Define the exact evidence emitted by HTML: start, checkpoint, draft, response, submit, completion, and other approved events.
- P2.7 Define what is local draft state and what is server-confirmed state.
- P2.8 Define the review/abstention path for ambiguous, unsupported, or low-confidence responses.
- P2.9 Validate that every student-visible question maps to the correct private assessment definition without exposing that definition to the browser.
- P2.10 Freeze versioned schemas and publish contract fixtures consumed by both repositories.

Acceptance:
- contract is derived from final validated HTML, not speculative placeholder fields;
- every question and checkpoint has a stable ID and defined evidence contract;
- student and private assessment data are demonstrably separated;
- production-to-application adapter tests pass on the real final package;
- both repositories use the same versioned contract fixtures;
- changes after freeze require a version increment and recorded compatibility decision.

**Phase 2 exit gate:** owner-approved final learning-package, HTML-player, and assessment contract with real package fixtures and passing cross-repository contract tests.

### Phase 3 — Map and consolidate databases

**Owner:** `cadas-cara-cerdas`  
**Status:** BLOCKED until Phase 2 exit gate  
**Target:** existing Neon `cadas-matematika / neondb / main`

Tasks:
- P3.1 Inventory the actual production-side database state, migrations, tables, constraints, indexes, functions, roles, RLS, and data. Distinguish disposable CI state from any persistent trial state.
- P3.2 Inventory the application Neon schema and current migration registry without changing it.
- P3.3 Map each production entity to an existing application entity or a genuinely new unified entity. Avoid duplicate package, asset, approval, audit, and assessment concepts.
- P3.4 Decide which production-control records and history must be migrated, which can remain as repository artifacts, and which are disposable trial data. Record rationale for each.
- P3.5 Design additive and reversible application-owned migrations. Preserve source IDs, version identity, hashes, approval provenance, and timestamps.
- P3.6 Define final RLS and privileges for production services, application runtime, teachers, evaluators, and administrators.
- P3.7 Rehearse schema and data migration on disposable PostgreSQL using a production-shaped snapshot; test counts, relationships, checksums, rollback/recovery, and idempotency.
- P3.8 Back up and verify the existing Neon database before any live change.
- P3.9 Apply the approved migration to the same existing Neon database only after explicit release authorization.
- P3.10 Move production API access to application-owned service endpoints; remove direct production database credentials only after cutover and verification.

Acceptance:
- one final Neon database, not a new project/database/branch;
- one migration owner and one authoritative migration history in the application repository;
- all required production and learning data mapped without silent loss;
- RLS and cross-role isolation tests pass;
- rollback/recovery rehearsal passes;
- application and production services verify the same unified system through approved APIs.

**Phase 3 exit gate:** successful, verified consolidation into the existing application Neon database, with no parallel authoritative database remaining.

### Phase 4 — Implement the application runtime from the frozen contract

**Owner:** `cadas-cara-cerdas`  
**Status:** BLOCKED until Phase 2; database-dependent tasks also require Phase 3

Tasks:
- P4.1 Implement or adapt package registration, immutable versioning, asset storage, and publication.
- P4.2 Implement the production service authentication and least-privilege API.
- P4.3 Implement isolated HTML player and validated message bridge.
- P4.4 Bind player events to authenticated learner, assignment, package version, and session.
- P4.5 Implement server-confirmed progress, resume, offline draft reconciliation, and idempotent event/submission handling.
- P4.6 Implement the assessment engine to match the frozen academic rubric and method semantics.
- P4.7 Implement confidence/unsupported-case handling and `needs_review`.
- P4.8 Implement teacher review and versioned adjudication.
- P4.9 Connect assessment evidence to competency mastery and progress.
- P4.10 Preserve historical assignment evidence against the exact package, rubric, and evaluator versions used.

Acceptance:
- runtime behavior matches the final package contract;
- no private assessment content is browser-accessible;
- learner/session/assignment isolation passes;
- supported response types and scoring behavior match approved test fixtures;
- teacher review and mastery decisions are attributable and versioned.

### Phase 5 — End-to-end G04 pilot in the main application

**Owner:** joint; application owns runtime, production owns content provenance  
**Status:** BLOCKED until Phases 1 and 2; full DB-backed trial requires Phase 3

Tasks:
- P5.1 Import the exact final G04 package through the production publisher/adapter.
- P5.2 Verify package manifest, media, HTML, hashes, question IDs, private assessment, and approval versions.
- P5.3 Create test teacher, class, student, and assignment through the real application flows.
- P5.4 Complete the material as a student using the deployed player.
- P5.5 Verify checkpoints, responses, save/resume, completion, and submission.
- P5.6 Verify automatic evaluation, partial credit, method recognition, confidence, and teacher-review routing against approved gold cases.
- P5.7 Verify teacher review, mastery, and student progress reporting.
- P5.8 Test negative cases: wrong role, cross-student access, stale package version, duplicate submission, invalid event, missing asset, interrupted upload, and uncertain evaluator output.
- P5.9 Record end-to-end evidence against the exact release hashes.

Acceptance:
- a real package produced by the production repository is usable in the main application without manual HTML rewriting;
- teacher and student journeys work end-to-end;
- assessment matches production academic standards;
- security, persistence, and recovery tests pass;
- owner and academic acceptance are recorded.

### Phase 6 — Cross-repository release and operational readiness

**Owner:** joint  
**Status:** BLOCKED until Phase 5

Tasks:
- P6.1 Run application CI and production CI on the exact release commits.
- P6.2 Run cross-repository contract, package import, and deployed browser tests.
- P6.3 Verify production and Preview environment configuration without exposing credentials.
- P6.4 Verify the application is connected to the agreed Neon project/database/branch.
- P6.5 Verify logs and monitoring do not expose secrets, answer keys, or private learner data.
- P6.6 Verify backup, recovery, and release rollback procedures.
- P6.7 Obtain explicit product-owner release approval.
- P6.8 Deploy the main application and publish only approved package versions.

Acceptance:
- all required CI and integration suites pass on exact commits;
- Preview acceptance passes;
- live database identity and role are verified safely;
- rollback and recovery are ready;
- owner explicitly authorizes production release.

---

## 4. Required architecture and data rules

### 4.1 Production manifest versus learning package

Do not collapse these into one overloaded manifest.

- **Production manifest** describes source revisions, scenes, narration, rendering, media assets, validation, and production release evidence.
- **Learning package manifest** describes what the application delivers to a learner: subject/program/grade, chapter/session, objectives, competencies, content, activities, questions, checkpoints, response types, assets, and package version.
- **Private assessment payload** describes correct answers, accepted methods, rubrics, scoring rules, evaluator constraints, and review thresholds.

The adapter connects them with stable IDs and version references. The production manifest remains useful for traceability; the learning package is the application-facing contract; the private assessment payload is server-only.

### 4.2 Version and immutability

- A published package version is immutable.
- An assignment pins one exact package version.
- Assessment evidence pins the exact rubric/evaluator version.
- A new material release creates a new package version.
- Historical submissions and mastery evidence must not be silently reinterpreted by a later rubric or evaluator.
- Every release is traceable to source, manifest, HTML, media, validation, and approval hashes.

### 4.3 Student/private boundary

Student HTML and browser-delivered assets may contain learning prompts, approved hints, examples, and feedback that are intentionally student-facing. They must not contain private answer keys, hidden answer maps, private rubric dimensions/weights, evaluator prompts, privileged API credentials, or database credentials.

Private assessment data is stored and evaluated server-side. The evaluator returns only the permitted feedback/result for the authenticated learner and assignment.

### 4.4 Database and API boundary after consolidation

After Phase 3:
- application repository owns every schema migration;
- application backend is the only database access boundary for production and learner operations;
- production workers use narrowly scoped service APIs;
- browser code never connects directly to Neon;
- runtime roles remain least-privilege and RLS-protected;
- service authentication is distinct from human user authentication;
- secrets are server-side and never logged.

### 4.5 Failure handling

Package publication and asset registration must be recoverable and idempotent. Use staging, checksum verification, durable job/outbox records where required, retryable operations, and explicit terminal failure states. A partially uploaded package must never appear as published. A retry must not create duplicate package versions, assets, submissions, or assessment results.

---

## 5. Current blockers and deferred work

### Active blockers

| ID | Blocker | Owner | Resolution gate |
|---|---|---|---|
| B-01 | Production main-head CI failure | Production | **RESOLVED** — run #1145 SUCCESS at current main commit |
| B-02 | Final in-scope HTML package set is not yet evidenced as complete and valid | Production | Phase 1 |
| B-03 | Final HTML-derived learning/assessment contract is not frozen | Joint | Phase 2 |
| B-04 | Production-to-application schema/data mapping is not yet complete | Application | Phase 3 |
| B-05 | Application assessment/player fit against final HTML is not yet proven | Application | Phase 4/5 |

### Explicitly deferred — do not implement before the gate

- Do not rewrite application assessment schema or evaluator semantics before Phase 2.
- Do not adapt final student HTML to a guessed application contract.
- Do not merge production migrations or data into the application Neon database before Phase 2.
- Do not delete the production database, production migration files, or production-side trial history.
- Do not replace the production assessment governance with the current application implementation.
- Do not build duplicate authentication, class, assignment, or learner identity systems in the production repository.
- Do not claim full integration from a successful upload or HTML preview alone.

---

## 6. Change control and status vocabulary

Every change that affects cross-repository architecture, academic requirements, database ownership, package compatibility, or phase sequencing must be recorded in this roadmap before implementation.

Each task must use one of these states:

- **NOT STARTED** — no implementation evidence.
- **IN PROGRESS** — work started; acceptance incomplete.
- **BLOCKED** — a named dependency or decision prevents progress.
- **PASS** — every acceptance criterion is satisfied with linked evidence.
- **DEFERRED** — intentionally postponed by this roadmap.
- **NOT APPLICABLE** — explicitly justified; never used to hide missing work.

A status update must include:
- task or blocker ID;
- exact repository and commit;
- exact CI run or test report;
- artifacts or logs supporting the claim;
- remaining gaps;
- next authorized action.

Do not infer PASS from a prior commit's CI result.

---

## 7. Immediate next actions

Only these actions are authorized immediately after establishing this roadmap:

1. **R-01 — PASS:** roadmap authority and application documentation pointers established.
2. **R-02 — PASS:** production CI regressions diagnosed and resolved; main-head run #1145 is green.
3. **R-03 — ACTIVE:** complete G04 academic/external audit and owner reapproval on exact source hashes; then resolve findings before regenerating final HTML.
4. **R-04 — ACTIVE / DEFERRED:** produce and validate real media, verify publication and bind assets to HTML; keep application player/assessment integration and database consolidation blocked until Phase 1 and Phase 2 exit gates pass.

No live Neon migration, schema merge, assessment rewrite, or final player integration is authorized in this immediate step.

---

## 8. Canonical domain references

### Production repository
- [Production repository](https://github.com/saintmi/cadas-video-production)
- [Production workflow](https://github.com/saintmi/cadas-video-production/blob/main/production/standards/PRODUCTION-WORKFLOW.md)
- [Video Factory QA](https://github.com/saintmi/cadas-video-production/blob/main/production/standards/VIDEO-FACTORY-QA.md)
- [Assessment and Evaluator Governance](https://github.com/saintmi/cadas-video-production/blob/main/docs/assessment/ASSESSMENT-AND-EVALUATOR-GOVERNANCE.md)
- [HTML Learning Player Contract](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/HTML-LEARNING-PLAYER-CONTRACT.md)
- [Production Database Migration Policy](https://github.com/saintmi/cadas-video-production/blob/main/docs/operations/DATABASE-MIGRATIONS.md)
- [Production curriculum and chapter source](https://github.com/saintmi/cadas-video-production/tree/main/production)

### Application repository
- [Application repository](https://github.com/saintmi/cadas-cara-cerdas)
- [Application CI](https://github.com/saintmi/cadas-cara-cerdas/actions)
- [Application migrations](https://github.com/saintmi/cadas-cara-cerdas/tree/main/database/migrations)
- [Application API handlers](https://github.com/saintmi/cadas-cara-cerdas/tree/main/api-handlers)

---

**Final governing principle:** produce and validate the academic HTML first in `cadas-video-production`; derive and freeze the real learning-package and assessment contract from that final HTML; only then adapt and consolidate the production database and application learning/assessment systems into the existing CADAS application database. The final product and unified system of record are owned by `cadas-cara-cerdas`.
