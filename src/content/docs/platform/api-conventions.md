---
title: API conventions
description: How the KarmaCircle API is organized - middleware order, validation, errors, authentication, rate limits, docs and route groups.
sidebar:
  order: 8
---

The API is an Express app written in TypeScript.
Every module follows the same shape, so a new route is easy to place and easy to find.

## What people can do

- Call the API from the web app or any HTTP client.
- Read the interactive API documentation at `/docs` on a locally running API.
- Check that the API is up with `GET /health/live` (no database) or `GET /health` (checks the database).

## How it works

### Middleware order

`createApp()` builds the app once, and both the Vercel function and the local server use it.
Middleware runs in this order:

```mermaid
flowchart TD
  A[helmet] --> B[compression]
  B --> C[request logging]
  C --> D[CORS allowlist]
  D --> E[JSON and form body]
  E --> F[cookie parser]
  F --> G[passport]
  G --> H[general rate limit]
  H --> I[health and docs routes]
  I --> J[module routers]
  J --> K[404 handler]
  K --> L[error handler]
```

1. `helmet` adds security headers.
2. `compression` compresses responses.
3. `pino-http` logs each request.
   Cookie and authorization headers are redacted.
4. `cors` allows only the web app's origin and any extra origins in `CORS_ORIGINS`, with credentials.
5. `express.json` (with a small body limit) and `express.urlencoded` parse bodies.
   Images never travel in a JSON body.
6. `cookie-parser` reads the `Token` cookie.
7. `passport.initialize()` supports Google sign-in.
   There is no server-side session store.
8. A general, in-memory rate limiter covers every route below it.
9. `GET /`, `GET /health/live`, `GET /health` and `/docs` come before the modules.
10. `routes/index.ts` mounts the module routers.
11. `notFoundHandler` answers unmatched paths with 404.
12. `errorHandler` is last, because Express recognizes it by its position and four arguments.

### Inside a route

A route file lists its guards left to right, then the handler:

`router.post("/path", limiter, requireAuth, validate(schema), asyncHandler(controller.fn))`

### Validation with Zod

- `validate(schema, part)` parses `body`, `query` or `params` with a Zod 4 schema and replaces the request part with the cleaned result.
- A failure throws a `ZodError`, which the error handler turns into `400` with a list of `{ path, message }`.
- Shared helpers in `utils/validation.ts` keep the error wording consistent.
- Every request array has a maximum length.
- The environment is validated the same way at startup, and the API refuses to start with a bad configuration.

### Errors with AppError

- Services throw `new AppError(statusCode, message)` for expected failures such as not found, conflict or forbidden.
- Route handlers are wrapped in `asyncHandler`, so a rejected promise reaches the error handler instead of crashing the process.
- `errorHandler` maps errors in this order: `AppError`, `ZodError`, a unique-key violation (409), text PostgreSQL cannot store (400), body parser errors with their own 4xx status, and everything else.
- Anything unexpected becomes a generic 500.
  The real error is logged but never sent to the client.

### Authentication

- Sign-in sets a signed JWT in the `Token` cookie.
- `requireAuth` verifies the token, then reads the user's `tokenVersion` from the database.
  A mismatch gives 401, which is how logout and password changes end every older session at once.
- `optionalAuth` does the same check but never rejects, for public routes that show a little more to the signed-in owner.
- After `requireAuth` a handler can type its request as `AuthenticatedRequest`, which guarantees `req.auth.email`.

### Rate limits

- A general limiter covers the whole API and counts in memory.
- Sign-in, sign-up and password reset use limiters that count in PostgreSQL, so every server instance shares one count.
- Individual routes that are cheap to call and costly to serve have their own limiter, such as creating an event, uploading a cover, ordering a payment, reporting a problem and recording a profile view.
  Some count per address and some per signed-in account.
- Daily budgets cap things that cost money or reach a stranger, such as queued emails and invitations.

### OpenAPI docs

Each route file carries `@openapi` comments.
`swagger-jsdoc` collects them and `swagger-ui-express` serves the result at `/docs`.
The page's own script, style and icon files come from `swagger-ui-dist` and are served by explicit `/docs/<file>` routes, so the Vercel build ships them with the function.

### Route groups

| Prefix | Module | What it covers |
| --- | --- | --- |
| `/auth` | auth | Sign up, sign in, email check, password reset, Google OAuth, session check, logout |
| `/user` | users, reports | Own profile, profile update, profile completion, problem reports |
| `/organizations` | organizations | Directory, taxonomy, own organization, public profile, follow, dashboard, profile view counting |
| `/events` | events | Directory, create, edit, publish, cancel, join, registrations, attendees, check-in, invites |
| `/payment` | payments | Create and verify Razorpay orders for an organization |
| `/product` | products | Product list, product by slug, cart |
| `/uploads` | uploads | Upload permission for event cover images |
| `/health/live`, `/health`, `/docs` | app | Liveness, database health, interactive docs |

## Rules and limits

- Controllers read the request and send the response.
  Services hold the rules and the queries.
- Lists use shared pagination helpers.
- Single-item lookups do not paginate.
- Routes that change data and send emails do both in one transaction (see [Jobs and worker](/platform/jobs-and-worker/)).
- Test-only and development-only helper routes exist only in those environments.

## Where it lives

| Piece | Where |
| --- | --- |
| App and middleware order | [`apps/api/src/app.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/app.ts) |
| Route mounting | [`apps/api/src/routes/index.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/routes/index.ts) |
| Error handler and `AppError` | [`error-handler.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/middleware/error-handler.ts) |
| Auth middleware | [`auth.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/middleware/auth.ts) |
| Validation middleware | [`validate.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/middleware/validate.ts) |
| Rate limits | [`rate-limit.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/middleware/rate-limit.ts) |
| Async wrapper | [`async-handler.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/utils/async-handler.ts) |
| OpenAPI setup | [`swagger.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/config/swagger.ts) |
| Module specs | [`apps/api/docs/specs`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/docs/specs) |

## Related

- [Architecture](/platform/architecture/)
- [Monorepo layout](/platform/monorepo-layout/)
- [Database](/platform/database/)
- [Accounts overview](/accounts/overview/)
- [Data flow](/web-app/data-flow/)
