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

The repository contains the first React/Vite runtime scaffold, the initial CADAS database baseline, Better Auth configuration/client/route, and a student login screen. The Better Auth schema has not yet been generated/applied; account provisioning, CADAS role/ownership authorization, first-login password change, Learning Player bridge, learning endpoints, and full end-to-end tests are still pending. This is not production-ready.
