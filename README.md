# CADAS Learning Platform

React + TypeScript + Vite frontend with Vercel Node.js API functions and Neon PostgreSQL.

## Local development

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set the server-only `DATABASE_URL`.
4. Run `npm run dev` for the frontend.

The Vercel API function in `api/` is executed by Vercel. For local API development use Vercel CLI (`vercel dev`) after linking the project.

## Database

The initial schema migration is `database/migrations/0001_initial_learning_core.sql`. Apply migrations explicitly to the intended Neon branch. Never commit a real connection string.

## Current implementation boundary

This is the first runtime scaffold and health-check slice, not a finished MVLA. Authentication provider, authorization middleware, Learning Player bridge, and learning endpoints are subsequent implementation gates.
