---
title: Monorepo layout
description: How the KarmaCircle repository is organized - folders, the feature-first web app and the module split inside the API.
sidebar:
  order: 3
---

KarmaCircle lives in one Git repository that holds the web app, the API and the worker.
A single pnpm workspace installs everything, and Turborepo runs commands across the apps.

## What people can do

- Find any part of the system by its folder name.
- Change one feature without touching unrelated code, because each feature keeps its files together.

## How it works

```
KarmaCircle/
  apps/
    web/        React and Vite single-page app
    api/        Express API and the database schema
    worker/     Go background worker
  docs/         Setup guides and written specs
  scripts/      Repository-level helper scripts
  .github/
    workflows/  CI and deploy pipelines
  package.json          root scripts: dev, build, lint, type-check, test
  pnpm-workspace.yaml   workspace packages
  turbo.json            Turborepo tasks and caching
  docker-compose.local.yml   optional local PostgreSQL
```

### Apps

| Folder | What it holds |
| --- | --- |
| `apps/web` | The web app. Built by Vite into static files. |
| `apps/web/src/app` | App shell: entry point, route table, Redux store. |
| `apps/web/src/features` | One folder per feature (see below). |
| `apps/web/src/components` | UI shared by more than one feature. |
| `apps/web/src/hooks` | Hooks shared across features. |
| `apps/web/src/services` | The shared API client and endpoint list. |
| `apps/web/src/types`, `statics`, `utils`, `styles`, `assets` | Shared types, reference data, helpers, styles and images. |
| `apps/web/e2e` | Playwright browser tests. |
| `apps/api/api` | The Vercel function entry point. |
| `apps/api/src` | The Express app (see below). |
| `apps/api/migrations` | Generated SQL migrations and their snapshots. |
| `apps/api/scripts` | Seed and maintenance scripts. |
| `apps/api/tests` | Jest tests, one database per run. |
| `apps/api/docs/specs` | Written specs for the API, one per module. |
| `apps/worker` | The Go worker: `main.go`, `queue.go`, `runner.go`, `email.go`, `rollup.go`, `config.go`. |
| `docs` | Local setup, database hosting, architecture notes and feature specs. |
| `.github/workflows` | `ci.yml`, the four deploy workflows, the worker wake call, PR title lint and release drafter. |

### The web app is feature-first

Code is grouped by what it does for a user, not by file type.
Each folder under `apps/web/src/features` owns only the subfolders it needs.

| Feature folder | Covers |
| --- | --- |
| `authentication` | Sign in, sign up, password reset, route guards |
| `onboarding-profile` | Individual profile setup |
| `organizations` | Directory, public profile, setup, sponsorship |
| `events` | Directory, detail page, create and edit forms, attendees |
| `dashboard` | The organization dashboard |
| `landing-home` | The home page |
| `error-handling` | The 404 page |
| `donate-shop-trending` | Payment integration files kept from earlier pages |

A feature may contain `components`, `hooks`, `pages`, `types`, `constants`, `utils` and `services`.
A file moves to a top-level shared folder only when more than one feature uses it.

### The API is split into modules

Each module under `apps/api/src/modules` owns one area and uses the same file roles:

| File | Role |
| --- | --- |
| `<name>.routes.ts` | URL paths, middleware order and the OpenAPI comments |
| `<name>.controller.ts` | Reads the request, calls the service, sends the response |
| `<name>.service.ts` | The rules, and the database queries through Drizzle |
| `<name>.validation.ts` | Zod schemas for the body, query and params |
| `<name>.model.ts` | The Drizzle table definitions and row types |

Modules today: `auth`, `users`, `organizations`, `events`, `payments`, `products`, `reports`, `uploads` and `jobs`.
Some modules add files for their own needs, such as `event.presenter.ts` and `event.notifications.ts`.
Shared code sits beside the modules:

| Folder | Holds |
| --- | --- |
| `src/routes` | `index.ts`, which mounts every module router |
| `src/middleware` | Auth, validation, rate limits, daily budgets, the error handler |
| `src/config` | Environment, database pool, logger, mailer, Passport, Swagger |
| `src/db` | `schema.ts` and database helpers |
| `src/utils` | `asyncHandler`, pagination, cursors, validation messages |
| `src/constants` | HTTP status codes and messages |

## Rules and limits

- A request flows routes, then controller, then service, then the database.
  Controllers never query the database, and services never read `req` or `res`.
- Tables are defined beside the module that owns them, and `src/db/schema.ts` only gathers them.
- The worker has no copy of the schema.
  It uses SQL against tables the API's migrations create.

## Where it lives

| Piece | Where |
| --- | --- |
| Workspace | [`pnpm-workspace.yaml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/pnpm-workspace.yaml) |
| Web features | [`apps/web/src/features`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features) |
| API modules | [`apps/api/src/modules`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules) |
| Route mounting | [`apps/api/src/routes/index.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/routes/index.ts) |
| Workflows | [`.github/workflows`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows) |

## Related

- [Architecture](/platform/architecture/)
- [API conventions](/platform/api-conventions/)
- [Local development](/platform/local-development/)
