---
title: Organizer tools
description: The hosting side of My Events and the attendee page, with search, check-in, CSV export, approve, decline and move up.
sidebar:
  order: 7
---

An organization manages its events from two screens: the Hosting side of My Events, and an attendee page for each event.

## What people can do

- See every event the organization hosts, split into Upcoming, Past and Drafts.
- Edit, publish, unpublish, cancel or delete from a row.
- Open the attendee page for any non-draft event.
- Switch between Going, Requests, Waitlist and Declined lists, and search by name or email.
- Check people in at the door, and undo it.
- Approve, decline, move up from the waitlist, or approve someone declined earlier.
- Invite by email and revoke unused invitations.
- Download everyone as a CSV file.

## How it works

```mermaid
flowchart TD
    A["My Events,<br/>Hosting"] --> B["Pick event,<br/>Attendees"]
    B --> C[Attendee page]
    C --> TOOLS["Search, export CSV,<br/>invite people"]
    C --> T{Which tab?}
    T -->|Going| E["Check in<br/>or undo"]
    T -->|Requests| F["Approve<br/>or decline"]
    T -->|Waitlist| G["Move up<br/>or decline"]
    T -->|Declined| H["Approve<br/>again"]
```

### My Events, Hosting

- Available to organization accounts, which open on Hosting by default.
- Lists: Upcoming (not yet ended, including one running now), Past, and Drafts.
  Drafts are visible only to the owner.
- A row shows a state label where it matters: Draft, Cancelled, Happening now or Ended.
- Each non-draft row has an Attendees link, with a count such as "3 waiting" for pending requests plus waitlisted people.
- Edit appears while the event has not ended and is not cancelled.
- A draft row has Publish and Delete draft, and Delete draft stays even after its dates pass.
- A published row has Unpublish (refused by the API once anyone has registered) and Cancel event, each with a confirmation.
- A cancelled event stays in its list with no actions.
- If Publish is refused because a field is missing, the row says why and offers a link to finish the event.
- The old address `/organization/events` redirects to the Hosting view.

### Attendee page

- Route: `/organization/events/:eventId/attendees`, behind sign-in.
  Only the hosting organization can read it.
  Everyone else gets 403.
- Rows load 50 at a time as the reader scrolls.
- The totals cover every status: going, checked in, pending, waitlisted, declined.
- The Requests, Waitlist and Declined tabs show with their counts on an event that is not open to everyone, or that has people waiting or declined.
  An open event with nobody waiting shows only the going list.
- Search is a case-insensitive literal match on the attendee's name or email, sent after a 300 ms pause in typing.
- A request note from the attendee is shown under the person.

### Actions

| Action | Where | What it does |
| --- | --- | --- |
| Check in | Going tab | Records the time. Checking in someone already checked in keeps the first time. Undo clears it. |
| Approve | Requests, Declined | The person becomes going and takes a spot, even past capacity. |
| Move up | Waitlist | The same approve action. The person becomes going. |
| Decline | Requests, Waitlist | Records the person as declined. They cannot ask again unless approved later. |
| Export CSV | top of page | Every registration of every status. |

- Check-in works only for people who are going, and not on a cancelled event.
- Approve and decline are refused on a cancelled or ended event.
- Approving someone already going changes nothing and sends nothing.
- Approving emails the person a confirmation.
  Declining emails them, with different wording if they were going.
- Declining someone who was going gives the spot back and clears their check-in.
- The CSV has the columns Name, Email, Registered at, Checked in, Checked in at, Status and Note.
  Cells that start with `=`, `+`, `-`, `@`, a tab or a carriage return are prefixed so a spreadsheet does not run them as formulas.

## Rules and limits

- The attendee list, export and every action need the hosting organization.
- Only the people who joined are listed.
  The public never sees attendee identities.
- Registrations are listed oldest first.
- Invite limits are on [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/).

## Where it lives

| Piece | Where |
| --- | --- |
| Hosting list | [`HostedEvents.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/HostedEvents.tsx) |
| Attendee page | [`EventAttendees.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/EventAttendees.tsx) |
| API routes | `GET /events?host=`, `GET /events/:uid/attendees`, `GET /events/:uid/attendees/export`, `PATCH /events/:uid/attendees/:registrationId`, `POST .../approve`, `POST .../decline` |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Table | `event_registrations` |

## Related

- [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/)
- [Emails and notifications](/events/emails-and-notifications/)
- [Screens](/events/screens/)
