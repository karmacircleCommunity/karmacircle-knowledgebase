---
title: Architecture
description: The whole KarmaCircle system on one page - browser, web app, API, database, worker and the outside services they call.
sidebar:
  order: 1
---

KarmaCircle is three programs and one database in a single repository.
A React web app runs in the browser, an Express API answers its requests, and a small Go worker does slow jobs in the background.
All three share one PostgreSQL database.

## What people can do

- Open the website and use it from any browser.
- Sign in with email and password, or with a Google account.
- Browse organizations and events, join events, follow organizations and support them with a payment.
- Receive emails about events they joined or run.

## The whole system

The three programs and the database, with where each one runs.

```mermaid
flowchart TD
  U([Browser])
  W["Web app<br/>React and Vite<br/>on Vercel"]
  A["API<br/>Express function<br/>on Vercel"]
  D[("PostgreSQL 17<br/>on Neon")]
  K["Go worker<br/>on Render"]
  U -->|loads pages| W
  U -->|HTTPS, cookie| A
  A -->|queries| D
  A -->|POST /wake| K
  K -->|claims jobs| D
```

The browser and the web app also call these outside services directly.

```mermaid
flowchart TD
  U([Browser])
  W[Web app]
  U -->|checkout| RP["Razorpay<br/>payments"]
  U -->|upload image| VB["Vercel Blob<br/>images"]
  U -->|address search| GE["Geoapify<br/>addresses"]
  W -->|page views| AN["Vercel<br/>Analytics"]
```

The API and the worker call these outside services.

```mermaid
flowchart TD
  A[API]
  K[Go worker]
  A -->|reset email| RS["Resend<br/>email"]
  A -->|orders, verify| RP["Razorpay<br/>payments"]
  A -->|upload token| VB["Vercel Blob<br/>images"]
  A -->|OAuth| GO["Google<br/>sign-in"]
  K -->|batch email| RS
```

The web app is plain static files.
Every piece of live data comes from the API, and the browser talks to the API directly.
The web app never talks to the database.

## How it works

The browser downloads the web app from Vercel.
From then on the app calls the API over HTTPS and sends the session cookie named `Token` with each call (`withCredentials`).
The API checks the request, reads or writes PostgreSQL through Drizzle, and answers with JSON.

Work that is slow or can fail, such as sending event emails, does not run inside the request.
The API writes a row into the `jobs` table in the same database transaction as the change it reports.
After the commit it pokes the worker with a `POST /wake` call.
The worker claims the row, sends the emails through Resend and marks the job done.
See [Jobs and worker](/platform/jobs-and-worker/).

### Request lifecycle

```mermaid
sequenceDiagram
  participant B as Browser
  participant V as Vercel
  participant G as Gate
  participant E as Express
  participant DB as PostgreSQL

  B->>V: Request with cookie
  V->>G: Rewrite to function
  G->>DB: select 1
  G->>E: Hand over
  E->>E: Middleware chain
  E->>DB: Read token version
  E->>E: Validate, service
  E->>DB: Drizzle query
  DB-->>E: Rows
  E-->>B: JSON response
```

1. The browser calls the API with credentials, so the `Token` cookie travels with the request.
2. Vercel rewrites every path to one serverless function, `api/index.ts`.
3. The function waits for a connection gate.
   The gate checks the database once per warm instance, and a failure answers `503`.
   `GET /health/live` skips the gate.
4. Express runs its middleware in a fixed order (see [API conventions](/platform/api-conventions/)).
5. The route runs its own guards: a rate limiter where needed, `requireAuth` for signed-in routes, and Zod validation of the input.
6. The controller reads the request and calls a service.
   The service holds the rules and talks to PostgreSQL through Drizzle.
7. The controller sends JSON.
   Any thrown error goes to `errorHandler`, which turns it into a status code and a short message.

## Rules and limits

- Dev and production each have their own database.
- The API keeps a small connection pool and uses the database provider's pooled connection string.
- The worker is the only program besides the API that writes to the database.
- Images never pass through the API.
  The browser uploads them straight to Vercel Blob with a short-lived token the API hands out.
- Password reset emails are sent by the API itself, inside the request, because the person is waiting for them.
  All other emails go through the queue.

## Where it lives

| Piece | Where |
| --- | --- |
| Web app | [`apps/web`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web) |
| API entry on Vercel | [`apps/api/api/index.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/api/index.ts) |
| Express app | [`apps/api/src/app.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/app.ts) |
| Database schema | [`apps/api/src/db/schema.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/db/schema.ts) |
| Worker | [`apps/worker`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker) |
| Queue calls from the API | [`apps/api/src/modules/jobs/job.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/jobs/job.service.ts) |

## Related

- [Tech stack](/platform/tech-stack/)
- [Monorepo layout](/platform/monorepo-layout/)
- [Database](/platform/database/)
- [Jobs and worker](/platform/jobs-and-worker/)
- [Deployment](/platform/deployment/)
