---
title: Emails and notifications
description: Every event email, who gets it and why, and how emails travel through the jobs table and the Go worker.
sidebar:
  order: 8
---

Events send email when something happens to an event or to a registration.
The API does not send the email itself.
It saves a job in the same database transaction as the change, and a separate Go worker sends it.

## What people can do

- People going get a confirmation, and a notice if the event's time, format, venue or meeting link changes.
- People who asked to join, or who were waitlisted, are told if the organizer declines them or the event is cancelled.
- Invited people get an invitation.
- Organizers hear about new joins and new requests.

## How it works

### The emails

| Email | Subject | Goes to | Sent when |
| --- | --- | --- | --- |
| Join confirmation | You're going to (event) | the person | they become going by joining, accepting an invitation, or being approved or moved up |
| Organizer joined | (name) joined (event) | the owner email of the hosting organization | someone becomes going by joining (not when the organizer approves) |
| Organizer request | (name) asked to join (event), or (name) joined the waitlist for (event) | the organization owner | a join ends up pending or waitlisted |
| Invitation | You're invited to (event) | the invited address, one each | the organizer invites a new address |
| Cancellation | (event) was cancelled | everyone going, pending or waitlisted, one message each | the event is cancelled |
| Change notice | (event) has changed | everyone going | a published event's time, format, venue or meeting link changes |
| Decline | Your place at (event) was removed, or Your request to join (event) was not approved | the person | the organizer declines them, unless already declined |

- The organizer emails carry the attendee's name and never their email address.
- Messages to groups are one message per person, so nobody sees another address.
- The change notice never writes the meeting link.
  It says the link is on the event page.
- Times in emails use the event's own timezone, or UTC if the event has none.
- Drafts send nothing.

### From change to inbox

```mermaid
sequenceDiagram
    participant U as Request
    participant A as API
    participant D as Postgres jobs table
    participant W as Go worker
    participant R as Email provider
    U->>A: Join, cancel, edit, invite or decide
    A->>D: Save the change and the email job together
    A->>W: POST /wake after commit
    W->>D: Claim oldest due job, lease 2 minutes
    W->>R: Send batch with an idempotency key
    alt Accepted
        W->>D: Mark done
    else Failure
        W->>D: Retry later
    end
```

1. The API renders the HTML and inserts an `email` job in the same transaction as the change (a transactional outbox).
   A change that rolls back leaves no email.
2. Before inserting, the API applies its daily caps (below).
   A list longer than 100 is split into several jobs.
3. After the transaction commits, the API calls `POST /wake` on the worker with a bearer secret.
   It waits at most about 1.5 seconds and ignores errors.
4. The worker claims the oldest due job with `FOR UPDATE SKIP LOCKED`.
   Claiming adds an attempt and moves `run_at` two minutes ahead, which acts as the lease.
5. The worker sends the batch (1 to 100 messages) to the email provider's batch endpoint, using the job id as an idempotency key, so a repeat does not send twice within 24 hours.
   Two jobs run at once, and requests are spaced at least 600 ms apart.
6. On success the job is marked `done`.
7. On a temporary failure the job is retried after 30 seconds, 2 minutes, 8 minutes and 32 minutes.
   A job has at most 5 attempts, then it is marked `dead`.
8. If the worker is not woken, it still picks jobs up when it starts, on the hourly wake call, and when the next queued job falls due.

The worker sends real email only when it runs with `APP_ENV=production`.
In other environments it logs the job instead of sending it.

## Rules and limits

### Daily caps

- The API applies daily budgets to the emails it queues, per recipient address and in total.
- Invitations have their own daily limit.
  Over it, the invite request answers 429 and no invite is saved.
- The worker keeps to a daily sending cap, set by `EMAIL_DAILY_CAP`.
  A job that does not fit waits until just after midnight UTC without using an attempt.
- Done jobs are deleted after seven days, dead jobs after thirty.

## Where it lives

| Piece | Where |
| --- | --- |
| Email wording | [`mailer.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/config/mailer.ts) |
| What triggers each email | [`event.notifications.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.notifications.ts) |
| Queue and wake | [`job.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/jobs/job.service.ts) |
| Daily caps | [`budget.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/middleware/budget.ts) |
| Worker | [`apps/worker/`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/worker/email.go), spec [`worker.md`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/docs/specs/worker.md) |
| Table | `jobs` |

## Related

- [Scheduled jobs](/events/scheduled-jobs/)
- [Editing and cancelling](/events/editing-cancelling/)
- [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/)
- [Jobs and worker](/platform/jobs-and-worker/)
