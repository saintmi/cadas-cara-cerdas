# CADAS Learning Platform

A React + TypeScript + Vite learning application with Vercel Node.js API functions, Better Auth, and Neon PostgreSQL.

## Local development

1. Install Node.js 20+.
2. Run `npm ci`.
3. Copy `.env.example` to an ignored local `.env` file and set the required server-only environment variables.
4. Run `npm run dev` for the frontend.
5. Use `vercel dev` for local API routes after linking the Vercel project.

Never place database credentials, authentication secrets, or provisioning secrets in `VITE_*` variables. Never commit real credentials.

## Application scope

The application owns learner/staff identity, classes, assignments, package versions, learning sessions/events/submissions, teacher review, mastery decisions, and progress. Generated HTML runs in a sandboxed player and communicates through a validated message bridge.

## Documentation

All CADAS product, architecture, API, security, integration, academic, and production documentation is centralized in [cadas-video-production](https://github.com/saintmi/cadas-video-production).

- [Product and Learning Platform](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/PRODUCT-AND-LEARNING-PLATFORM.md)
- [HTML Learning Player Contract](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/HTML-LEARNING-PLAYER-CONTRACT.md)
- [Assessment and Evaluator Governance](https://github.com/saintmi/cadas-video-production/blob/main/docs/assessment/ASSESSMENT-AND-EVALUATOR-GOVERNANCE.md)

The `docs/README.md` in this repository is only a pointer. The machine-readable generator fixture `templates/CANONICAL_LESSON_DATA.template.json` remains here because the generator and CI consume it; it is a code asset, not maintained documentation.

## Verification

Run `npm run typecheck`, `npm test`, and `npm run build`. Check the latest [GitHub Actions workflows](https://github.com/saintmi/cadas-cara-cerdas/actions) for the exact commit before reporting a PASS. A green CI run does not prove live user provisioning or production readiness.
