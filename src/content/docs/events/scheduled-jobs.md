---
title: Scheduled jobs
description: What runs on a schedule or in the background today for events and the platform, and what is not built yet.
sidebar:
  order: 9
---

Almost everything about events happens when someone clicks.
The background work today is the worker's job queue, an hourly wake call, and one housekeeping task.

## What people can do

Nothing here is something a person does.
This page explains what runs by itself, so you know what to expect.

## How it works

```mermaid
flowchart TD
    A[GitHub Actions cron, minute 17 each hour] -->|POST /wake| W[Go worker]
    B[API after a change commits] -->|POST /wake| W
    C[Worker starts] --> W
    W --> D[Queue an analytics rollup job]
    W --> E[Delete old finished jobs]
    W --> F[Drain the jobs table]
    F --> G[email jobs]
    F --> H[analytics_rollup jobs]
    I[A queued job falls due] --> W
```

The worker (`apps/worker`) does not poll an idle queue.
It does its work when one of three things happens:

1. It starts.
2. Something calls `POST /wake`.
   The API does after queuing email.
   A scheduled workflow does too.
3. The next queued job falls due, for example a retry or an email waiting for the next day's cap.

### What runs today

| What | When | What it does |
| --- | --- | --- |
| Email jobs | whenever one is queued or falls due | sends event emails, see [Emails and notifications](/events/emails-and-notifications/) |
| Hourly wake | GitHub Actions cron `17 * * * *` on the default branch | calls `POST /wake` so retries and capped jobs still run when the worker has been idle. GitHub may delay or skip a run |
| Analytics rollup | on worker start and on each wake, at most one per 10 minutes | recounts organization profile views into daily totals. It is not about events |
| Cleanup | on the same trigger as the rollup | deletes done jobs after 7 days and dead jobs after 30 days |

A wake call needs the configured bearer secret, and it refuses a request with a body.
`GET /healthz` answers 200 without touching the database.

Two jobs run at a time.
A lease of two minutes lets another run pick up a job whose worker died.

## Rules and limits

- Job kinds today are only `email` and `analytics_rollup`.
- Retry delays are 30 seconds, 2 minutes, 8 minutes, then 32 minutes, with at most 5 attempts.
- The analytics rollup is deduplicated per 10-minute slot with a `dedupe_key`.
- The worker keeps to a daily email cap, set by `EMAIL_DAILY_CAP`.

### Not built yet

- Reminder emails before an event starts.
- Any scheduled job for events: nothing marks an event completed, closes registration or tidies up on a timer.
  An event is past simply because its end time has gone by.
- Automatically moving someone up from the waitlist when a spot frees.
  Organizers move people up by hand.
- Postponed events.
  The status list is only draft, published and cancelled.
- Reinstating a cancelled event.

## Where it lives

| Piece | Where |
| --- | --- |
| Worker | [`apps/worker/`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/main.go) and its [README](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/README.md) |
| Loop | [`runner.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/runner.go), [`queue.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/queue.go) |
| Hourly wake | [`worker-wake.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/worker-wake.yml) |
| Spec | [`docs/specs/worker.md`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/docs/specs/worker.md), [`apps/api/docs/specs/jobs.md`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/docs/specs/jobs.md) |
| Tables | `jobs`, `organization_view_daily` |

## Related

- [Emails and notifications](/events/emails-and-notifications/)
- [Events overview](/events/overview/)
- [Jobs and worker](/platform/jobs-and-worker/)
