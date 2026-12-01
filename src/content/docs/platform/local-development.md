---
title: Local development
description: The short version of running KarmaCircle on your own computer - tools, ports, commands and environment variable names.
sidebar:
  order: 7
---

You can run the whole system on one computer with a local PostgreSQL database.
No hosted accounts or production credentials are needed.
The full step-by-step guide is [`docs/LocalDevSetup.md`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/docs/LocalDevSetup.md).

## What people can do

- Run the web app, API, database and worker locally.
- Load demo data to click around with.
- Run the tests against their own throwaway databases.

## How it works

```mermaid
flowchart LR
  B([Browser]) -->|3000| W[Web app]
  B -->|5050| A[API]
  A -->|5432| D[(PostgreSQL)]
  A -->|wake 8080| K[Worker]
  K --> D
```

1. Install Git, Node.js 22 or newer, pnpm 11.22.0 and PostgreSQL 17.
   Install Go 1.26 only if you want the worker.
2. Clone the repository and run `pnpm install --frozen-lockfile` from the root.
3. Start PostgreSQL and create a database such as `karmacircle_dev`.
   A container works too: `docker compose -f docker-compose.local.yml up -d`.
4. Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env`.
5. Create the tables and load demo data.
6. Start the web app and the API.
7. Optionally start the worker in a second terminal.

### Ports

| Part | Address |
| --- | --- |
| Web app | `http://localhost:3000` |
| API | `http://localhost:5050` |
| API docs | `http://localhost:5050/docs` |
| Worker | `http://localhost:8080` |
| PostgreSQL | `localhost:5432` |

Browser tests use ports 3001 and 5051, so they do not collide with `pnpm dev`.

### Commands

| Command | What it does |
| --- | --- |
| `pnpm --filter karmacircle-api db:migrate` | Applies migrations |
| `pnpm --filter karmacircle-api db:seed` | Loads demo data |
| `pnpm dev` | Runs the web app and the API |
| `cd apps/worker && DATABASE_URL=... go run .` | Runs the worker |
| `pnpm lint` | ESLint for web and API |
| `pnpm type-check` | TypeScript checks |
| `pnpm build` | Production builds |
| `pnpm test` | API tests, web unit tests and browser tests |
| `pnpm --filter karmacircle-api db:generate` | Writes a migration after a schema change |
| `go vet ./...` | Checks the worker, from `apps/worker` |

## Rules and limits

- Never point `DATABASE_URL` at production or at a database holding real personal data.
- The seed script refuses a database that is not on your computer unless you pass an explicit flag.
- Local development does not send real email.
  A password reset link can be read from a development-only route on the API.
- Without a worker running, queued emails wait in the `jobs` table.
- Without a blob token, cover images are saved to a local folder and served by the API.
- The worker reads environment variables only, never a `.env` file.
- Every `VITE_` variable is built into public JavaScript, so never put a secret in one.

### Environment variable names

API, in `apps/api/.env`:

- Required: `DATABASE_URL`, `JWT_SECRET`, `SECRET_KEY`, `CLIENT_ID`, `CLIENT_SECRET`, `CALLBACK_URL`, `successURL`, `ORIGIN_URL`.
- Optional: `NODE_ENV`, `PORT`, `WORKER_URL`, `WORKER_WAKE_SECRET`, `CORS_ORIGINS`, `ORIGIN_DOMAIN`, `BLOB_READ_WRITE_TOKEN`, `UPLOADS_DIR`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.

Web, in `apps/web/.env`:

- `VITE_API_URL` (required), `VITE_RAZORPAY_KEY_ID`, `VITE_GEOAPIFY_API_KEY`.

Worker, in the shell:

- `DATABASE_URL` (required), `PORT`, `APP_ENV`, `WORKER_WAKE_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `EMAIL_DAILY_CAP`.

## Where it lives

| Piece | Where |
| --- | --- |
| Full guide | [`docs/LocalDevSetup.md`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/docs/LocalDevSetup.md) |
| Container database | [`docker-compose.local.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/docker-compose.local.yml) |
| API settings schema | [`apps/api/src/config/env.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/config/env.ts) |
| Worker settings | [`apps/worker/config.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/config.go) |
| Seed script | [`apps/api/scripts/seed-demo-data.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/scripts/seed-demo-data.ts) |

## Related

- [Monorepo layout](/platform/monorepo-layout/)
- [Database](/platform/database/)
- [Deployment](/platform/deployment/)
