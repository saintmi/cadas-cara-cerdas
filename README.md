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

This repository owns the main Les CADAS learning application. It owns learner/staff identity, classes, assignments, application APIs, and—after the roadmap's HTML and database consolidation gates—the unified learning-package runtime, HTML player, assessment, teacher review, mastery, progress, and canonical database migrations.

Generated academic materials and their production evidence originate in [cadas-video-production](https://github.com/saintmi/cadas-video-production). That repository is the upstream academic and production system; this repository is the final learner-facing product and eventual unified system of record.

## Documentation and execution authority

The single cross-repository execution roadmap is [docs/ROADMAP.md](docs/ROADMAP.md). It governs both repositories, phase sequencing, database consolidation timing, acceptance gates, blockers, and release decisions.

Production-specific academic and technical references remain in [cadas-video-production](https://github.com/saintmi/cadas-video-production), including:
- [Production workflow](https://github.com/saintmi/cadas-video-production/blob/main/production/standards/PRODUCTION-WORKFLOW.md)
- [Video Factory QA](https://github.com/saintmi/cadas-video-production/blob/main/production/standards/VIDEO-FACTORY-QA.md)
- [HTML Learning Player Contract](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/HTML-LEARNING-PLAYER-CONTRACT.md)
- [Assessment and Evaluator Governance](https://github.com/saintmi/cadas-video-production/blob/main/docs/assessment/ASSESSMENT-AND-EVALUATOR-GOVERNANCE.md)

These domain references do not replace or override the unified roadmap.

## Verification

Run `npm run typecheck`, `npm test`, and `npm run build`. Check the latest [GitHub Actions workflows](https://github.com/saintmi/cadas-cara-cerdas/actions) for the exact commit before reporting a PASS. A green CI run does not prove live user provisioning or production readiness.
