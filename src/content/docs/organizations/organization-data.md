---
title: Organization data
description: Columns, types and limits of the organizations table and the tables for follows, raw profile views and daily view totals.
sidebar:
  order: 6
---

Four PostgreSQL tables hold organization data.
The definitions live in the API's organization model file.

## What people can do

This page is a reference.
It is for readers and tools that need exact column names, types and limits.

## How it works

```mermaid
erDiagram
    users ||--o{ organizations : owns
    organizations ||--o{ organization_follows : has
    users ||--o{ organization_follows : makes
    organizations ||--o{ organization_analytics_events : receives
    organizations ||--o{ organization_view_daily : summed_in
```

Every related table points at `organizations.handle`, and deleting or renaming a handle cascades to them.
Support orders in `payment_orders` also point at the handle, but with `restrict` on delete (see [Payment data](/payments/payment-data/)).

## `organizations`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Primary key, random default |
| `handle` | text | Not null, unique. The public address |
| `name` | text | Not null. Up to 120 characters when saved |
| `owner_email` | text | Not null. References `users.email`, cascades. Private |
| `tag` | text | One value from the tags list |
| `domains` | text[] | Default empty. Up to 5 values from the causes list |
| `description` | text | Up to 500 characters |
| `team_size` | integer | At least 1 |
| `city`, `state` | text | Up to 120 characters each |
| `address` | text | Up to 200 characters |
| `map_iframe` | text | A map embed link |
| `website` | text | URL |
| `contact_email` | text | Public |
| `contact_phone` | text | Private |
| `logo`, `cover` | text | Image links, up to 2000 characters |
| `gallery` | text[] | Default empty. Up to 12 links |
| `social_links` | jsonb | Default `{}`. Keys `instagram`, `facebook`, `twitter`, `linkedin`, `youtube` |
| `leadership` | jsonb | Default `[]`. Up to 8 entries of `name`, `title`, optional `photo`, `bio` |
| `sponsorship_enabled` | boolean | Default false. Whether the Support button is on |
| `funds_raised` | double precision | 0 or more. Typed by the organization |
| `funds_goal` | double precision | 0 or more |
| `raised_via_platform_paise` | bigint | Default 0, 0 or more. Sum of verified payments in paise |
| `followers` | integer | Default 0. Counter kept in step with follows |
| `status` | text | `draft` (default), `live` or `suspended` |
| `verified` | boolean | Default false. Not settable through the organization's routes |
| `members` | jsonb | Default `[]`. Private. Entries of `email`, `role` (`owner`, `admin`, `editor`) and `addedAt`. Sign-up writes one owner entry |
| `created_at`, `updated_at` | timestamptz | Default now |

Indexes: one on `owner_email`, and a directory index on `status`, `sponsorship_enabled` (descending), `verified` (descending), `created_at` (descending) and `id` (descending).

Check constraints: `status` is one of the three values, `team_size >= 1`, `funds_raised >= 0`, `funds_goal >= 0`, `raised_via_platform_paise >= 0`.

## `organization_follows`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Primary key |
| `organization_handle` | text | Not null. References `organizations.handle`, cascades |
| `follower_email` | text | Not null. References `users.email`, cascades |
| `is_demo` | boolean | Default false. Marks sample rows |
| `created_at` | timestamptz | Default now |

Unique on (`organization_handle`, `follower_email`), so a person follows an organization once.
Indexes on (`follower_email`, `created_at` descending) and (`organization_handle`, `created_at` descending).

## `organization_analytics_events`

One row per recorded profile view.
Rows older than 365 days are deleted.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Primary key |
| `organization_handle` | text | Not null. References `organizations.handle`, cascades |
| `event_type` | text | Not null. Only `profile_view` is allowed |
| `is_demo` | boolean | Default false. Marks sample rows |
| `demo_key` | text | Unique when set. Used only for sample rows |
| `occurred_at` | timestamptz | Default now |

Indexes on (`organization_handle`, `occurred_at` descending, `is_demo`) and on `occurred_at`.

## `organization_view_daily`

Profile views counted per UTC day.
Written only by the Go worker's rollup job and read by the API for the dashboard.

| Column | Type | Notes |
| --- | --- | --- |
| `organization_handle` | text | Part of the primary key. References `organizations.handle`, cascades |
| `day` | date | Part of the primary key. UTC day |
| `views` | integer | Not null |
| `demo_views` | integer | Not null. Of those, how many are from sample rows |

Index on `day`, used to find the newest rolled-up day.

## Where it lives

| Piece | Where |
| --- | --- |
| Table definitions | [`organization.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.model.ts) |
| Request limits | [`organization.validation.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.validation.ts) |
| Rollup writer | [`rollup.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/rollup.go) |

## Related

- [Organizations overview](/organizations/overview/)
- [Follows and analytics](/organizations/follows-and-analytics/)
- [Payment data](/payments/payment-data/)
