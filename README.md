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
- `POST /api/learning/submissions`, `POST /api/learning/events`
- `GET/POST /api/teacher/reviews`, `GET /api/teacher/submissions`, `POST /api/teacher/mastery`, `GET /api/progress`
- `POST /api/account/change-password`

Every business endpoint requires a Better Auth session and checks the CADAS role and class scope on the server. The HTML Learning Player runs in a sandboxed iframe; content communicates through a validated postMessage bridge. The backend remains the source of truth for identity, class access, answers, and progress.

## Verification boundary

The Neon schema has been applied and structurally verified. Latest GitHub Actions run #183 passed: TypeScript checks, Better Auth schema generation, all migrations on a clean PostgreSQL database, transactional learning-to-mastery flow, student username/adult email authentication smoke tests, production and full dependency audits, unit tests, and production build. A green CI run does not replace a live deployment test with real owner-created accounts and student/teacher pilot data. Vercel deployment remains pending. Vercel Blob package uploads require `BLOB_READ_WRITE_TOKEN`. A real student-to-teacher end-to-end pilot remains a separate gate.


## HTML5 Learning Player bridge contract

Published HTML runs in an iframe with `sandbox="allow-scripts allow-forms"` and no same-origin privilege. Do not connect package HTML directly to NeonDB or call internal APIs from the iframe. Send structured messages to the parent window:

- Event: `{ type: "CADAS_EVENT", eventType: "question.viewed" | "hint.shown" | "explanation.shown" | "game.completed" | "test.started" | "test.submitted", payload: {...} }`
- Answer: `{ type: "CADAS_SUBMISSION", questionId: "stable-question-id", response: {...} }`
- Completion: `{ type: "CADAS_COMPLETE" }`

Example:

```js
window.parent.postMessage({
  type: "CADAS_SUBMISSION",
  questionId: "Q01",
  response: { selectedOption: "B" }
}, "*");
```

The parent application generates idempotency identifiers, validates message shape, and forwards data to authenticated endpoints. Never include passwords, email addresses, or other unnecessary student personal data in package messages. The server remains authoritative for session ownership and storage.
