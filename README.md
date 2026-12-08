# CADAS Learning Platform

React + TypeScript + Vite frontend with Vercel Node.js API functions, Better Auth, and Neon PostgreSQL.

## Local development

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set server-only `DATABASE_URL`, `BETTER_AUTH_SECRET` (at least 32 high-entropy characters), `BETTER_AUTH_URL`, and `BETTER_AUTH_TRUSTED_ORIGINS`.
5. Run `npm run dev` for the frontend.
6. Use `vercel dev` for local API routes after linking the Vercel project.

Never put database credentials or authentication secrets in variables prefixed with `VITE_`.

## Authentication

- Students sign in with username/student code and password. They do not use or see an email address.
- Admin, teachers, and guardians sign in with their registered email and password.
- Student technical email addresses are generated server-side as `student.{internal_user_uuid}@accounts.lescadas.site`. They are non-deliverable identifiers only; do not create mailboxes or send messages to them.
- Public sign-up is disabled. Account provisioning and CADAS role authorization must be implemented server-side.
- Better Auth schema migration must be generated from the exact installed Better Auth version before applying it to Neon.

## Database

The initial CADAS domain schema is `database/migrations/0001_initial_learning_core.sql`. Apply migrations explicitly to the intended Neon branch. Never commit a real connection string.

## Current implementation boundary

The repository contains a React/Vite application, Better Auth 1.7.29, student username and adult email login, account provisioning APIs, role-scoped classes/students/guardians, HTML5 package upload/publication, assignments, learning sessions/events/submissions, teacher review/mastery decisions, progress reporting, and a sandboxed Learning Player. Database and auth migrations are applied to the existing Neon project. This remains an MVP under verification, not a production release.


## Initial setup (before Vercel deployment)

1. Create a private `.env` file from `.env.example`; never commit it.
2. Set `DATABASE_URL`, `BETTER_AUTH_SECRET` (32+ random characters), `CADAS_PROVISIONING_SECRET` (a separate 32+ random secret), and local `BETTER_AUTH_URL` / trusted origins.
3. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`.
4. Run `npm run seed:catalog` once to create the Mathematics pilot subject, Regular program, and SD 4–6 / SMP 7–9 levels.
5. Set `CADAS_BOOTSTRAP_ADMIN_EMAIL`, `CADAS_BOOTSTRAP_ADMIN_PASSWORD` (12+ characters), and `CADAS_BOOTSTRAP_ADMIN_NAME`; run `npm run bootstrap:admin` once. Do not reuse the temporary password in other systems.
6. Remove the bootstrap variables after successful creation. The super admin creates staff accounts and classes through the app.
7. Run all numbered SQL migrations in order. Migrations 0001 and 0003–0007 are tracked in `cadas.schema_migrations`; 0002 Better Auth is tracked separately in `auth.schema_migrations`.

## API surface currently scaffolded

- `GET /api/health`, `GET /api/me`
- `GET/POST /api/staff`, `GET/POST /api/students`
- `GET/POST /api/classes`, `POST /api/classes/teachers`
- `GET /api/catalog`, `GET/POST /api/competencies`, `POST /api/guardians/link`, `GET /api/guardians/students`
- `GET/POST /api/packages`, `POST /api/packages/upload`, `POST /api/packages/publish`
- `GET/POST /api/assignments`
- `GET/POST /api/learning/sessions`, `GET /api/learning/session`
- `POST /api/learning/submissions`, `POST /api/learning/events`, `POST /api/learning/checkpoint`
- `GET/POST /api/teacher/reviews`, `GET /api/teacher/submissions`, `POST /api/teacher/mastery`, `GET /api/progress`
- `POST /api/account/change-password`

Every business endpoint requires a Better Auth session and checks the CADAS role and class scope on the server. The HTML Learning Player runs in a sandboxed iframe; content communicates through a validated postMessage bridge. The backend remains the source of truth for identity, class access, answers, and progress.

## Verification boundary

**Verification snapshot: 7 December 2026**

- GitHub Actions run #416: passed TypeScript typecheck, Better Auth schema generation, all migrations on a clean PostgreSQL database, end-to-end learning evidence and teacher mastery smoke test, real student/adult authentication smoke tests, dependency security audits, unit tests, synthetic HTML5 Player generation/backtest (including video embed, matching/ordering responses, autosave/resume and completion), and production build.
- Vercel production deployment is READY on `main`; aliases include `lescadas.site`, `www.lescadas.site`, and the Vercel project domains.
- Neon production schema: 31 CADAS tables. CADAS migrations 0001 and 0003–0012 are recorded in `cadas.schema_migrations`; Better Auth migration 0002 is recorded separately in `auth.schema_migrations`. A pre-migration Neon snapshot (`pre-cadas-0009-0012-2026-12-07`) was created before applying migrations 0009–0012.
- Vercel production environment has server-side database/auth/provisioning settings and `BLOB_READ_WRITE_TOKEN` configured. Secret values must never be copied into source control or exposed in client code.
- The pilot catalog currently contains Mathematics, Regular program, and six levels (SD 4–6, SMP 7–9).

**Remaining live-activation gates (not represented as CI failures):**

- Production Neon has one active Super Admin account. No teacher, guardian, or student accounts, competencies, learning packages/package versions, classes, assignments, or learning sessions have been provisioned yet. The owner must provision these through the app using the existing Super Admin account; do not invent or commit credentials.
- Provision teacher/guardian/student accounts, add approved competencies and the first approved HTML5 package, then create a class and assignment.
- Execute a real browser-based student → saved answer/checkpoint → session completion → teacher review/mastery → progress report pilot. Synthetic CI coverage is not a substitute for this production-data pilot.
- Verify the upload/publish flow against the production Blob store with a real package and confirm the published HTML and video work from the student account.

The platform is an MVP under controlled pilot verification, not yet an open production service. A green CI run and READY deployment do not by themselves mean students can begin using it.


## HTML5 Learning Player bridge contract

Published HTML is loaded only from the approved Vercel Blob public-content hostname in a cross-origin iframe with `sandbox="allow-scripts allow-forms allow-same-origin allow-presentation"`. The content origin must remain different from the CADAS app origin; the parent rejects untrusted origins and unexpected message sources. Do not allow arbitrary HTML hosts, same-origin package URLs, direct NeonDB access, or direct API calls from package HTML.

Send structured messages to the parent window:

- Event: `{ type: "CADAS_EVENT", eventType: "question.viewed" | "hint.shown" | "explanation.shown" | "game.completed" | "test.started" | "test.submitted", payload: {...} }`
- Answer: `{ type: "CADAS_SUBMISSION", questionId: "stable-question-id", idempotencyKey: "uuid", response: {...} }`
- Draft checkpoint: `{ type: "CADAS_CHECKPOINT", drafts: {...} }`
- Completion: `{ type: "CADAS_COMPLETE", eventId: "uuid" }`

Example:

```js
window.parent.postMessage({
  type: "CADAS_SUBMISSION",
  questionId: "Q01",
  idempotencyKey: crypto.randomUUID(),
  response: { selectedOption: "B" }
}, "*");
```

The parent verifies the iframe origin and source window, validates message shape, generates or verifies idempotency identifiers, and forwards data to authenticated endpoints. Draft checkpoints are saved server-side and restored when the student resumes; the player becomes read-only after completion is acknowledged. Never include passwords, email addresses, or other unnecessary student personal data in package messages. The server remains authoritative for session ownership, canonical question validation, answers, and progress.
