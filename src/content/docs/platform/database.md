---
title: Database
description: The PostgreSQL schema, every table and how they relate, plus how migrations are written and applied.
sidebar:
  order: 4
---

KarmaCircle stores everything in one PostgreSQL 17 database.
The API reads and writes it through Drizzle ORM, and the Go worker reads and writes a few tables with plain SQL.

## What people can do

- Keep accounts, organizations, events, registrations, payments and queued jobs in one place.
- Run the same schema on a laptop, in CI and on the hosted database, because it is built from the same SQL files.

## How it works

Each table is defined in TypeScript next to the module that owns it.
`apps/api/src/db/schema.ts` only gathers them for `drizzle-kit`, which writes SQL migration files from the differences.

### Tables and relations

Only the key columns are drawn.
The model files hold every column.

Accounts, organizations, their follows and their profile views.

```mermaid
erDiagram
  users ||--o{ organizations : owns
  users ||--o{ organization_follows : follows
  organizations ||--o{ organization_follows : followed_by
  organizations ||--o{ organization_analytics_events : viewed
  organizations ||--o{ organization_view_daily : daily_totals

  users {
    uuid id PK
    text email UK
    text user_name UK
    text user_type
    int token_version
  }
  organizations {
    uuid id PK
    text handle UK
    text owner_email FK
    text status
    bool verified
  }
  organization_follows {
    uuid id PK
    text organization_handle FK
    text follower_email FK
  }
  organization_analytics_events {
    uuid id PK
    text organization_handle FK
    text event_type
    timestamptz occurred_at
  }
  organization_view_daily {
    text organization_handle PK
    date day PK
    int views
    int demo_views
  }
```

Events, who registers for them and who is invited.

```mermaid
erDiagram
  organizations ||--o{ events : hosts
  users ||--o{ event_registrations : registers
  events ||--o{ event_registrations : has
  events ||--o{ event_invites : invites

  users {
    uuid id PK
  }
  organizations {
    text handle UK
  }
  events {
    uuid id PK
    text uid UK
    text organizer_handle FK
    text status
    text mode
    int capacity
    int registration_count
  }
  event_registrations {
    uuid id PK
    text event_uid FK
    uuid user_id FK
    text status
  }
  event_invites {
    uuid id PK
    text event_uid FK
    text email
  }
```

Payments, plus the job queue and the rate limit counters.

```mermaid
erDiagram
  organizations ||--o{ payment_orders : receives

  organizations {
    text handle UK
  }
  payment_orders {
    uuid id PK
    text organization_handle FK
    bigint amount_paise
    text status
  }
  jobs {
    bigint id PK
    text kind
    text status
    int attempts
    timestamptz run_at
    text dedupe_key UK
  }
  rate_limits {
    text key PK
    int count
    timestamptz reset_at
  }
```

Two more tables that stand alone.

```mermaid
erDiagram
  products {
    uuid id PK
    text product_slug UK
  }
  problem_reports {
    uuid id PK
    text email
  }
```

`jobs`, `rate_limits`, `products` and `problem_reports` have no foreign keys.

### What each table holds

| Table | Holds |
| --- | --- |
| `users` | Every login, individuals and organizations alike, told apart by `user_type`. |
| `organizations` | An organization's public record, owned by one user through `owner_email`. |
| `organization_follows` | Which user follows which organization. One row per pair. |
| `organization_analytics_events` | Raw profile views. |
| `organization_view_daily` | Profile views totalled per organization per UTC day, written by the worker. |
| `events` | Events, including drafts and cancelled events. |
| `event_registrations` | One row per person per event, with a status such as going, waitlisted or declined. |
| `event_invites` | Emails invited to an invite-only event. |
| `payment_orders` | Razorpay orders created for an organization's sponsorship flow. |
| `jobs` | The background queue. See [Jobs and worker](/platform/jobs-and-worker/). |
| `rate_limits` | Counters for rate limits and daily budgets. |
| `products` | Shop products. |
| `problem_reports` | Submissions from the report-a-problem form. |

## Rules and limits

### Keys and deletes

- Organizations, follows, views, events, registrations and invites point at each other by natural keys: `users.email`, `organizations.handle` and `events.uid`.
  Those foreign keys cascade on update, so a rename follows through.
- Deleting a user, organization or event removes the rows that depend on it.
- `payment_orders` uses `restrict` on delete, so money records are never removed as a side effect.
- `event_registrations.user_id` points at `users.id`.

### Naming

- Tables are plural `snake_case`: `event_registrations`.
- Columns are `snake_case` in SQL and `camelCase` in TypeScript: `organization_handle` is `organizationHandle`.
- Primary keys are `uuid` with a random default, except `jobs.id`, which is a bigint identity.
- Times are `timestamptz`.
- Indexes end in `_idx`, unique constraints in `_unique`, and check constraints in `_check`, all prefixed with the table name.
- Status and type columns are text with a check constraint, not a PostgreSQL enum.
- Sample rows made by the demo seed in `organization_follows`, `organization_analytics_events`, `events`, `event_registrations` and `payment_orders` carry `is_demo = true`.

### Migrations

1. Edit the table in the module's `.model.ts` file.
2. From `apps/api`, run `pnpm db:generate --name=what_changed`.
   This writes a numbered SQL file and a snapshot into `apps/api/migrations`.
3. Read the generated SQL and commit it with the code.
4. Run `pnpm db:migrate` to apply it locally.

Files are numbered in order, for example `0000_users_organizations.sql` through `0005_read_path_indexes.sql`.
`db:migrate` applies only the files a database has not had yet, so running it twice does nothing.
Nothing migrates when the API boots.
The deploy pipeline applies migrations before the new API goes live (see [Deployment](/platform/deployment/)).
Because the new schema is live briefly before the new code, a migration is written to work with the code already running: add first, and remove or rename in a later release.

### Connections

- The API uses a small pool of at most five connections and the provider's pooled connection string.
- Migrations use the direct connection string.
- The connection string is read as verified TLS.
- The hosted database scales to zero when idle, so the first request after a quiet period can be slower.
  `GET /health/live` answers without touching the database, and `GET /health` runs a query.

## Where it lives

| Piece | Where |
| --- | --- |
| Schema barrel | [`apps/api/src/db/schema.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/db/schema.ts) |
| Users | [`user.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/users/user.model.ts) |
| Organizations, follows, views | [`organization.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.model.ts) |
| Events, registrations, invites | [`event.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.model.ts) |
| Payments | [`order.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/order.model.ts) |
| Jobs | [`job.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/jobs/job.model.ts) |
| Rate limits | [`rate-limit.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/middleware/rate-limit.model.ts) |
| Products, reports | [`product.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/products/product.model.ts), [`report.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/reports/report.model.ts) |
| Migrations | [`apps/api/migrations`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/migrations) |
| Drizzle config | [`apps/api/drizzle.config.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/drizzle.config.ts) |
| Pool | [`apps/api/src/config/database.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/config/database.ts) |

## Related

- [Jobs and worker](/platform/jobs-and-worker/)
- [Architecture](/platform/architecture/)
- [Local development](/platform/local-development/)
- [Account data](/accounts/account-data/)
- [Organization data](/organizations/organization-data/)
- [Event data reference](/events/event-data/)
- [Payment data](/payments/payment-data/)
