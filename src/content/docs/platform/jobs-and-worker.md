---
title: Jobs and worker
description: How slow work such as email is queued in PostgreSQL and run by the Go worker, including retries and cleanup.
sidebar:
  order: 5
---

Some work is too slow to do while a person waits, such as sending an email to every attendee.
The API writes that work into a `jobs` table and a small Go program, the worker, carries it out.

## What people can do

- Get emails about events they joined or run, without the page waiting for the email to send.
- See organization profile views totalled per day on the organization dashboard.

## How it works

### The pattern

The API uses a transactional outbox.
The job row is written in the same database transaction as the change it reports.
If the change is saved, the job is saved, and if the change is rolled back, the job is gone too.
Nothing is queued for a change that never happened, and no change is saved without its emails.

After the commit, the API makes a best-effort `POST /wake` call to the worker.
It waits a short moment at most and ignores any error.
The job is already safe in the table, so a missed wake call only means a later start.
A scheduled GitHub workflow also calls `/wake` once an hour as a safety net.

### Life of a job

```mermaid
sequenceDiagram
  participant A as API
  participant D as PostgreSQL
  participant W as Worker
  participant R as Resend

  A->>D: BEGIN, change data
  A->>D: insert email job
  A->>D: COMMIT
  A->>W: POST /wake
  W->>D: claim one due job
  D-->>W: job, lease set
  W->>R: send batch
  R-->>W: accepted
  W->>D: mark done
```

1. A service calls `transactionWithEmails`.
   Inside the transaction it changes data and calls `enqueueEmail`, which inserts `email` jobs.
   A long list is split into jobs of at most 100 messages each.
2. After the commit the API calls `wakeWorker()`.
3. The worker's run loop wakes up.
   It first queues an `analytics_rollup` job and deletes old jobs, then drains the queue.
4. Two goroutines claim jobs one at a time.
5. Each job runs under a one minute timeout.
6. The result is written back, and the loop sleeps until the next job falls due.
   It never polls an idle queue, so a database that scales to zero can stay asleep.

### Job status

```mermaid
stateDiagram-v2
  [*] --> queued: inserted
  queued --> queued: claimed (lease)
  queued --> queued: retry with backoff
  queued --> queued: deferred
  queued --> done: success
  queued --> dead: permanent error
  queued --> dead: attempts used up
  done --> [*]: deleted after 7 days
  dead --> [*]: deleted after 30 days
  dead --> queued: manual requeue
```

`queued` covers both "waiting its turn" and "claimed and running", because a claimed job stays `queued` while its lease runs.

## Rules and limits

### Claiming and the lease

A job is claimed with one statement: an `UPDATE` over a `SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1`.
`SKIP LOCKED` lets several workers claim at once without waiting for each other and without taking the same row.
The claim adds one to `attempts` and moves `run_at` two minutes into the future.
That is the lease.
No transaction stays open while an email is sent.
If the worker dies mid-job, the lease runs out and the job becomes due again.

Every write of a result also checks `attempts`.
A worker that overran its lease therefore cannot overwrite the result of a newer claim.

### Retries and backoff

| Outcome | What happens |
| --- | --- |
| Success | Status becomes `done` and `finished_at` is set. |
| Temporary failure | `run_at` moves forward and `last_error` is saved. Waits are 30 seconds, 2 minutes, 8 minutes, then 32 minutes. |
| Permanent failure | Status becomes `dead`. Examples: a bad payload, an unknown job kind. |
| Fifth failed attempt | Status becomes `dead` (`max_attempts` defaults to 5). |
| Deferred | The daily email cap is reached. The job waits until just after midnight UTC and the attempt is given back. |

To run a dead job again, set its `status` to `queued` and `attempts` to 0.

### Delivery guarantee

Jobs run at least once.
Each email job sends its id to Resend as an idempotency key, so a repeat within 24 hours does not send the batch twice.

### Job kinds

| Kind | Payload | What it does |
| --- | --- | --- |
| `email` | `{"messages":[{"to","subject","html"}]}`, 1 to 100 messages | Sends one batch through Resend. The API renders the messages and the worker adds the sender. Real email goes out only when the worker's `APP_ENV` is `production`. In other environments the job is logged instead of sent. |
| `analytics_rollup` | none | Recounts raw profile views into `organization_view_daily`, one row per organization per UTC day. Safe to run twice. |

The worker queues the `analytics_rollup` job itself, at most once per ten minutes, using a `dedupe_key` so repeated wake calls do not pile up.
Requests to Resend are spaced out, and the worker keeps to a daily cap of emails per UTC day, set by `EMAIL_DAILY_CAP`.

### Cleanup

The run loop deletes `done` jobs after 7 days and `dead` jobs after 30 days.
Email payloads contain addresses, so finished jobs do not stay for ever.

### The worker's HTTP endpoints

| Endpoint | Behavior |
| --- | --- |
| `POST /wake` | Needs the configured bearer secret, compared in constant time. Refuses a request with a body. Answers `202` and wakes the loop. |
| `GET /healthz` | Answers `200` without querying the database. |

## Where it lives

| Piece | Where |
| --- | --- |
| Table | [`job.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/jobs/job.model.ts) |
| Enqueue and wake | [`job.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/jobs/job.service.ts) |
| Transaction helper | [`event.notifications.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.notifications.ts) |
| Claim, retry, cleanup | [`apps/worker/queue.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/queue.go) |
| Run loop and backoff | [`apps/worker/runner.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/runner.go) |
| Email handler | [`apps/worker/email.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/email.go) |
| Rollup handler | [`apps/worker/rollup.go`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/rollup.go) |
| Hourly wake call | [`worker-wake.yml`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/.github/workflows/worker-wake.yml) |
| Worker spec | [`docs/specs/worker.md`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/docs/specs/worker.md) |

## Related

- [Architecture](/platform/architecture/)
- [Database](/platform/database/)
- [Deployment](/platform/deployment/)
- [Emails and notifications](/events/emails-and-notifications/)
- [Scheduled jobs](/events/scheduled-jobs/)
- [Follows and analytics](/organizations/follows-and-analytics/)
