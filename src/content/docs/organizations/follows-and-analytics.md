---
title: Follows and analytics
description: How following works, how profile views are recorded and rolled up each day, and how the dashboard combines stored and live counts.
sidebar:
  order: 4
---

People can follow organizations, and every public profile load counts as a view.
A background worker adds the raw views up into one row per organization per day.

## What people can do

- Signed-in people follow or unfollow an organization from its profile.
- Organization owners see follower and view numbers on their dashboard.

## How it works

### Follow and unfollow

1. `GET /organizations/:handle/follow` tells a signed-in account whether it follows the organization.
2. `POST /organizations/:handle/follow` adds a row to `organization_follows` and adds one to the `followers` counter, both in one transaction.
3. `DELETE /organizations/:handle/follow` removes the row and subtracts one from the counter (never below zero).
4. Following and unfollowing are idempotent: repeating either changes nothing.
5. Following needs a live organization, and an owner cannot follow their own organization (`400`).
6. A signed-out visitor who presses Follow sees a prompt to sign in.

### Profile views and the daily rollup

```mermaid
sequenceDiagram
    participant W as Web
    participant A as API
    participant D as Database
    participant G as Go worker
    W->>A: POST profile-view
    A->>A: Limits checked
    A->>D: Insert raw view row
    G->>D: Queue rollup job
    G->>D: Upsert daily totals
    W->>A: GET dashboard
    A->>D: Read daily plus live
    A-->>W: viewsByDay
```

1. The profile page posts to `POST /organizations/:handle/analytics/profile-view` once per profile it opens, without waiting for the answer.
2. The API checks the limits, confirms the organization is live, and inserts a row into `organization_analytics_events` with `event_type = profile_view`.
   The response is `204`.
3. A purge, run at most once a day, deletes raw rows older than 365 days.
4. The Go worker (`apps/worker`) runs the `analytics_rollup` job.
   It is woken by the API's call to its `/wake` endpoint or by a scheduled call.
   Each wake queues at most one rollup per 10 minutes, using a dedupe key.
5. The job recounts raw views from the day before the newest row in `organization_view_daily` (everything the first time) and writes one row per organization per UTC day with `views` and `demo_views`.
   It overwrites what it finds, so running it twice changes nothing and a gap while the worker slept is filled by the next run.
6. When the owner opens the dashboard, the API builds the 90-day chart from two sources:
   - Days before the newest rolled-up day come from `organization_view_daily`.
   - The newest rolled-up day, which may be only partly counted, and every later day are counted live from the raw rows.
   A late or missing worker therefore never leaves a gap in the chart.
7. The "last 7 days" and "last 30 days" totals are always counted from the raw rows, as a rolling window back from the moment of the request.

## Rules and limits

- Profile-view requests are rate limited, and stored views have a daily budget.
- A view counts a profile load, not a unique person.
- Days are UTC days.
- Raw views are kept for 365 days.
- The public follower figure is the `followers` counter on `organizations`.
  The dashboard counts rows in `organization_follows`.

## Where it lives

| Piece | Where |
| --- | --- |
| Follow button and view call | [`OrganizationProfile.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/pages/OrganizationProfile.tsx) |
| API routes | `GET`, `POST`, `DELETE /organizations/:handle/follow`; `POST /organizations/:handle/analytics/profile-view` |
| Service | [`organization.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.service.ts) (`follow`, `unfollow`, `recordProfileView`, `findViewsByDay`) |
| Rollup job | [`rollup.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/rollup.go) |
| Rollup scheduling | [`queue.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/queue.go) (`scheduleRollup`) |
| Tables | `organization_follows`, `organization_analytics_events`, `organization_view_daily` |

## Related

- [Owner dashboard](/organizations/dashboard/)
- [Organization data](/organizations/organization-data/)
- [Directory and public profile](/organizations/directory-and-profile/)
- [Jobs and worker](/platform/jobs-and-worker/)
