---
title: Deployment
description: How code reaches the dev and production environments - the GitHub Actions pipeline, migrations, Vercel deploys and the worker.
sidebar:
  order: 6
---

Pushing code to a branch deploys it.
A push to `dev` updates the dev environment, and a push to `main` updates production.
Every deploy runs the checks first and stops if they fail.

## What people can do

- Ship the web app and the API separately, because each has its own workflow and path filter.
- Run any deploy by hand from the GitHub Actions page.

## How it works

There are two environments, dev and production.
Each has its own Vercel project for the web app, its own Vercel project for the API, and its own Neon database.
The Go worker is hosted on Render.

```mermaid
flowchart TD
  P["Push to<br/>dev or main"] --> F{Path filter}
  F -->|"apps/api or<br/>lockfile"| VA[Validate]
  F -->|"apps/web or<br/>lockfile"| VW[Validate]
  VA --> M["Apply<br/>migrations"]
  M --> PA["vercel pull<br/>and build"]
  PA --> DA["vercel deploy<br/>prebuilt"]
  VW --> PW["vercel pull<br/>and build"]
  PW --> DW["vercel deploy<br/>prebuilt"]
```

### The pipeline, step by step

1. A push to `dev` or `main` starts a workflow when it touches that app's folder, `pnpm-lock.yaml` or `pnpm-workspace.yaml`.
   A manual run also works.
2. The `Validate` job calls the shared `ci.yml`.
   On a throwaway PostgreSQL 17 service it installs with `pnpm install --frozen-lockfile`, then runs lint, type-check and build through Turborepo, then the API tests and the web unit tests.
3. The `Deploy` job runs only for this repository and only on the matching branch.
   It runs one at a time per workflow, so two deploys never migrate the database together.
4. For the API only, `pnpm db:migrate` runs first, against the direct database connection.
   If it fails, nothing is deployed.
5. The job installs the Vercel CLI, then runs `vercel pull`, `vercel build --prod` and `vercel deploy --prebuilt --prod`.
   The app is built in GitHub's runner and uploaded already built.

Pull requests run `ci.yml`, and a separate check that the pull request title follows Conventional Commits.
A release drafter workflow prepares release notes on `main`.

### Workflows

| Workflow | Branch | Deploys |
| --- | --- | --- |
| `api-production.yml` | `main` | Production API, with migrations |
| `api-production-dev.yml` | `dev` | Dev API, with migrations |
| `web-prodtest.yml` | `main` | Production web app |
| `web-production-dev.yml` | `dev` | Dev web app |
| `worker-wake.yml` | `main` | Nothing. Calls the worker's `/wake` every hour. |
| `ci.yml` | pull requests and reuse | Checks only |

### The worker

The worker has no Vercel project.
It is a Docker image built from `apps/worker/Dockerfile`: a Go build stage, then a minimal image with no shell that runs as a non-root user.
Render builds and runs that image.
The hourly `worker-wake.yml` call is a safety net that starts any work that fell due while the worker was idle.

## Rules and limits

- Secrets live in GitHub Actions secrets and in each platform's settings.
  Their values are never in the repository.
- A migration should work with the code that is already running, because the new schema is live a short time before the new code.
  Add first, and remove or rename in a later release.
- Environment variable names for each part are on [Local development](/platform/local-development/).

## Where it lives

| Piece | Where |
| --- | --- |
| Shared checks | [`.github/workflows/ci.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/ci.yml) |
| API deploy, production | [`api-production.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/api-production.yml) |
| API deploy, dev | [`api-production-dev.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/api-production-dev.yml) |
| Web deploy, production | [`web-prodtest.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/web-prodtest.yml) |
| Web deploy, dev | [`web-production-dev.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/web-production-dev.yml) |
| Worker wake | [`worker-wake.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/worker-wake.yml) |
| Vercel settings | [`apps/api/vercel.json`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/vercel.json), [`apps/web/vercel.json`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/vercel.json) |
| Worker image | [`apps/worker/Dockerfile`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/Dockerfile) |

## Related

- [Architecture](/platform/architecture/)
- [Database](/platform/database/)
- [Jobs and worker](/platform/jobs-and-worker/)
