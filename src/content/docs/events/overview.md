---
title: Events overview
description: What an event is on KarmaCircle, its lifecycle, formats, kinds and access levels, with a map of the other events pages.
sidebar:
  order: 1
---

An event is a drive, class, camp or meetup that an organization hosts and that people can find, join or be invited to.
Only organization accounts can create and host events.
Every signed-in person can join them.

## What people can do

- Organizations create an event, save it as a draft, publish it, edit it, take it back to a draft (while nobody has registered) or cancel it.
- Anyone can browse the public directory and open an event page, signed in or not.
- Signed-in people can join, ask to join, join a waitlist or accept an invitation, and can leave until the event starts.
- Organizations manage who is going: approve, decline, move people up from the waitlist, check people in, invite by email and export a CSV.
- People going get emails about their event, and organizers get emails about new joins and requests.

## How it works

An event has one stored status: `draft`, `published` or `cancelled`.
"Past" is not stored.
An event counts as past once its end time has gone by.

```mermaid
stateDiagram-v2
    [*] --> Draft: save as draft
    [*] --> Published: publish on create
    Draft --> Published: publish
    Published --> Draft: unpublish, only if nobody registered
    Draft --> [*]: delete draft
    Published --> Cancelled: cancel, cannot be undone
    Published --> Past: end time passes
    Cancelled --> Past: end time passes
```

1. A new event is either saved as a draft (visible only to its organization) or published straight away.
2. A draft becomes public when it is published and passes the full publishing checks.
3. A published event can go back to a draft only while nobody has registered.
4. A published event can be cancelled until it ends.
   It stays public with a Cancelled badge and nothing can undo it.
5. Once the end time passes, the event is shown under Past and can no longer be edited or cancelled.

### Formats

Every event has one format, stored as `mode`.

| Format | Needs to publish |
| --- | --- |
| `Offline` | address, city, state, country |
| `Online` | platform and meeting link |
| `Hybrid` | all six of the above, because it has a venue and an online way to join |

Switching format drops the fields that belong only to the other format.

### Kinds

The kind of an event is stored as `eventType`.

| Stored value | Label on the site |
| --- | --- |
| `volunteering` | Volunteering drive |
| `fundraiser` | Fundraiser |
| `workshop` | Workshop or training |
| `awareness` | Awareness campaign |
| `meetup` | Meetup or networking |
| `cultural` | Cultural or community event |
| `other` | Other |

### Access levels

| Level | Stored value | Who gets in |
| --- | --- | --- |
| Open to everyone | `open` | Any signed-in person joins straight away. |
| Approval required | `approval` | Anyone can ask, and the organizer approves or declines each person. |
| Invite only | `invite` | Only people the organizer invited by email. The event still shows in the directory. |

An invited person gets in on any level, even when the event is full.
See [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/).

### A person's standing

Each registration has one status: `going`, `pending` (asked to join), `waitlisted` or `declined`.
Only `going` holds a spot.

## Rules and limits

- Only organization accounts can create, edit, publish, cancel or manage attendees.
  A personal account gets a 403.
- The page address (`uid`) is chosen at creation and never changes.
- The meeting link of an online or hybrid event is shown only to the hosting organization and to people who are going.
- Joining and leaving close when the event starts.

## Where it lives

| Piece | Where |
| --- | --- |
| Web feature | [`apps/web/src/features/events/`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/SPEC.md) |
| API module | [`apps/api/src/modules/events/`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Model | [`event.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.model.ts) |
| Constants | [`event.constants.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.constants.ts) |
| Tables | `events`, `event_registrations`, `event_invites`, `jobs` |

## Related

- [Creating an event](/events/creating-an-event/)
- [Drafts and publishing](/events/drafts-and-publishing/)
- [Editing and cancelling](/events/editing-cancelling/)
- [Joining and attending](/events/rsvp-and-attending/)
- [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/)
- [Organizer tools](/events/organizer-tools/)
- [Emails and notifications](/events/emails-and-notifications/)
- [Scheduled jobs](/events/scheduled-jobs/)
- [Event data reference](/events/event-data/)
- [Discovering events](/events/discovering-events/)
- [Screens](/events/screens/)
