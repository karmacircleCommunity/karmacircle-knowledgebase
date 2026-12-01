---
title: Editing and cancelling
description: How an organizer edits an event, what is locked, how conflicts are handled, and what cancelling does and who is told.
sidebar:
  order: 4
---

An organizer can change an event until it ends, and can cancel it once.
A cancelled event stays on the site.

## What people can do

- Edit a draft or a published event on the edit form, in four sections: Basics, Attendance, Date and place, More details.
- Change the format, with the other format's fields dropped.
- Change capacity or remove it.
- Cancel a published event.

## How it works

```mermaid
flowchart TD
    A[Open edit form] --> B[Change fields]
    B --> C[Browser compares with stored event]
    C --> D[PATCH with changed fields only]
    D --> E{Event still as read?}
    E -->|No| F[409, reload and try again]
    E -->|Yes| G[Rules checked on merged event]
    G --> H[Saved, version goes up]
    H --> I{Published and plans changed?}
    I -->|Yes| J[Email to people going]
    I -->|No| K[No email]
```

1. The edit page loads a fresh copy of the event and keeps it until the form saves.
2. On save, the browser builds a `PATCH /events/:uid` body of only the fields that changed.
3. The API loads the event, checks the caller hosts it, and refuses a cancelled or ended event with 409.
4. It merges the change into the stored event and re-checks the rules for its status.
5. Inside a transaction it locks the event row and saves with a version check.
6. If the event changed since it was read, the answer is 409 "This event just changed. Reload and try again."
7. If a published event's time, format, venue or meeting link changed, an email to the people going is queued in the same transaction.

### Cancelling

```mermaid
sequenceDiagram
    participant O as Organizer
    participant A as API
    participant J as jobs table
    O->>A: POST /events/uid/cancel
    A->>A: Event not ended, not cancelled, not a draft
    A->>A: Status becomes cancelled
    A->>J: Queue cancellation emails
    A-->>O: Event Cancelled
```

1. The service checks the caller hosts the event, refuses a draft (delete it instead), and refuses an ended or already cancelled event.
2. One conditional update flips the status to `cancelled` and records `cancelledAt`.
   Two taps cannot both succeed.
3. In the same transaction the cancellation emails are queued, then the worker is woken.

## Rules and limits

### Editing

- Only changed fields are sent.
  A start time left alone is never re-sent, so a running event can still have a typo fixed.
- The page address is locked.
  Sending `uid` is a 400.
- A new start time must be in the future.
  An unchanged start may already be past.
- A published event stays complete.
  Its format's fields must be present, and a description or cover that is sent cannot be blank, and a description needs at least 20 characters.
- Blank text or `null` clears an optional field.
  An empty list clears a list.
- Switching format drops the other format's fields.
  Offline drops platform, meeting link, link delivery and join requirements.
  Online drops address, city, state, country, map and directions.
  Hybrid keeps both.
- Capacity cannot go below the number of people already going (409).
  Setting capacity recounts people going.
- Editing is refused for a cancelled event or one that has ended.
- A draft follows the draft rules and sends no emails.
- Joining and leaving do not change the event's version, so people joining never make an organizer's save fail.

### Cancelling

- The event stays public with a Cancelled badge.
- New joins are refused with 409.
  Existing registrations are kept.
- People can still leave a cancelled event until its start time.
- Check-in, approvals and invitations are closed.
  Editing is closed.
- There is no undo and no reinstate.
  Published events cannot be deleted.
- Cancelling is refused once the event has ended.

### What attendees are told

- Cancelling queues one email each to everyone going, pending or waitlisted.
  Declined people are not emailed.
- A change of time, format, venue or meeting link queues an email to the people going, listing what moved.
  The meeting link itself is never written in the email.
  The event page shows it to people going.
- Time is compared to the minute.
  Clearing a leftover field that the format ignores is not a change.
- Other edits send nothing.
- Details of delivery are on [Emails and notifications](/events/emails-and-notifications/).

## Where it lives

| Piece | Where |
| --- | --- |
| Screens | [`EditEvent.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/EditEvent.tsx) at `/organization/events/:eventId/edit`, cancel dialog [`CancelEventDialog.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/CancelEventDialog.tsx) |
| Change builder | [`buildEventChanges.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/utils/buildEventChanges.ts) |
| API routes | `PATCH /events/:uid`, `POST /events/:uid/cancel` |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Emails | [`event.notifications.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.notifications.ts) |
| Table | `events` |

## Related

- [Drafts and publishing](/events/drafts-and-publishing/)
- [Emails and notifications](/events/emails-and-notifications/)
- [Organizer tools](/events/organizer-tools/)
