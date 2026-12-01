---
title: Drafts and publishing
description: What a draft needs, what publishing checks, how to unpublish, and when a draft can be deleted.
sidebar:
  order: 3
---

A draft is an event that is saved but not public.
Only the organization that owns it can see it or open its page.

## What people can do

- Save an event as a draft with only the basics.
- Come back later, finish it on the edit form and publish it.
- Publish a draft straight from My Events.
- Take a published event back to a draft, while nobody has registered.
- Delete a draft for good.

## How it works

```mermaid
flowchart TD
    A[Draft saved] --> B[Edit later]
    B --> C{Publish}
    C --> D[Unsaved edits sent first]
    D --> E[Publishing checks]
    E -->|Pass| F[Status becomes published]
    E -->|Fail| G[Fields still needed are listed]
    F --> H{Unpublish?}
    H -->|Nobody registered| A
    H -->|Someone registered| I[Refused, cancel instead]
    A --> J[Delete draft]
```

1. A draft is created with `status: draft` on `POST /events/create`, or by unpublishing.
2. Publishing from the edit form first sends any unsaved edits as a `PATCH`.
3. `POST /events/:uid/publish` checks that the caller hosts the event and that it is not already published or cancelled.
4. The full publishing rules run, including a start in the future.
5. The status is saved with a version check.
   If the event changed in the meantime, the request gets a 409.
6. If a field is missing, the response lists what the draft still needs, and the My Events row shows why it was not published.

## Rules and limits

### Draft rules

A draft needs only:

- name (10 to 80 characters), page address, format, start and end moments.

Anything else is optional, but whatever is filled in must pass its length and format rules.
A draft's start must still be in the future when created, and a draft edit that moves the start needs a future start.

### Publish checks

Publishing, whether on create or on an existing draft, also needs:

- a description of 20 to 200 characters
- a cover image
- the format's fields: city, state, country and address for Offline, platform and meeting link for Online, all six for Hybrid
- a start in the future, and an end after the start

The web form also asks for the kind of event before publishing.

### Unpublish

`POST /events/:uid/unpublish` takes a published event back to a draft.
It is refused with 409 when:

- anyone has registered (in any status), so the organizer must cancel instead
- the event is cancelled or has ended
- it is already a draft

My Events then opens the Drafts list.

### Delete

`DELETE /events/:uid` works only on a draft.
A published or cancelled event answers 409, so published events are never deleted.
A draft can be deleted even after its dates have passed.
If the draft was published while the request ran, it stays.

## Where it lives

| Piece | Where |
| --- | --- |
| Screens | My Events Hosting, Drafts list ([`HostedEvents.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/HostedEvents.tsx)), edit form ([`EditEvent.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/EditEvent.tsx)) |
| API routes | `POST /events/:uid/publish`, `POST /events/:uid/unpublish`, `DELETE /events/:uid` |
| Rules | [`event.validation.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.validation.ts) (`addEventRuleIssues`) |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Table | `events` (`status`, `version`) |

## Related

- [Creating an event](/events/creating-an-event/)
- [Editing and cancelling](/events/editing-cancelling/)
- [Event data reference](/events/event-data/)
