---
title: Joining and attending
description: How people join, ask to join, wait on a waitlist, accept invitations and leave, and how the meeting link and My Events attending tabs behave.
sidebar:
  order: 5
---

A signed-in person joins an event from its page.
What happens next depends on the event's access level, its capacity and whether the person was invited.

## What people can do

- Join an open event and be going at once.
- Ask to join an approval event, with an optional note of up to 300 characters.
- Join the waitlist when an event is full and the waitlist is on.
- Accept an invitation, on any access level, even when the event is full.
- Leave, withdraw a request or leave the waitlist, until the event starts.
  A cancelled event can still be left.
- See their own standing on the event page and under My Events, Attending.

## How it works

```mermaid
sequenceDiagram
    participant P as Person
    participant W as Web
    participant A as API
    participant D as Database
    P->>W: Click join
    W->>A: POST /events/uid/join with optional note
    A->>D: Lock the event row
    A->>D: Look up invite and existing registration
    A->>A: Decide status
    A->>D: Insert registration, take a spot if going
    A->>D: Queue emails in the same transaction
    D-->>A: Commit
    A->>A: Wake the worker
    A-->>W: status going, pending or waitlisted
    W-->>P: Button and message update
```

1. `POST /events/:uid/join` runs in one transaction that locks the event row, so the last spot cannot be taken twice.
2. It refuses a missing or draft event (404), a cancelled event (409), the hosting organization (409) and an event that has started (409).
3. It looks up any invite for the person and any existing registration.
4. The status is decided by the rules on [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/).
5. The registration is inserted.
   For going, a spot is taken and two emails are queued: the person's confirmation and a notice to the organizer.
6. For pending or waitlisted, a request notice is queued for the organizer.
7. After the commit the API calls the worker's wake endpoint.

Asking twice is harmless and returns the existing standing with 200.

### The join button

The page reads the person's standing from `GET /events/:uid/registration`, which returns `status` (going, pending, waitlisted, declined or none), `joined` (true only for going) and `invited`.
The button then offers one of these:

| Situation | What the page shows |
| --- | --- |
| Hosting organization | no join control |
| Going | Leave event (Remove my registration if cancelled) |
| Invited | Accept invitation |
| Pending | Withdraw my request |
| Waitlisted | Leave the waitlist |
| Declined | a note that the organizer did not approve |
| Invite-only, not invited | an invite-only message, and "Invited? Sign in" when signed out |
| Full, waitlist on | Join the waitlist |
| Full, waitlist off | Full |
| Approval event | Request to join |
| Open event | Join this event |

Asking to join or joining a waitlist opens a dialog for the optional note.
Leaving asks for confirmation.
A signed-out visitor is sent to sign in when they try to join.

### The meeting link

- The API removes `platformLink` from every event response.
- It adds it back only for the hosting organization and for a signed-in person whose registration is going.
- Pending, waitlisted and declined people do not get it, and neither do invited people who have not joined.
- Before joining, the page says the link is shown once you have joined.
  After the event has started, it says joining has closed.

### Leaving

- `DELETE /events/:uid/registration` removes the registration.
- If the person was going, the spot is given back.
- It is refused with 409 once the event has started.
- A person the organizer declined cannot leave (409).
  Their record stays so they cannot simply ask again.
- Leaving does not move anyone up.
  The organizer moves people up from the waitlist by hand.

### My Events, Attending

`/events/mine` has an Attending view for every account, with three lists:

| List | Contents |
| --- | --- |
| Upcoming | events the person registered for that have not ended, soonest first, including one running now |
| Past | events the person registered for that have ended, latest first |
| Invited | upcoming events the person was invited to by email and has not joined, leaving out drafts, cancelled events, started events and ones they already hold a registration for |

Each row shows a pill: "You're going", "You joined" (for a past event), "Requested", "Waitlisted", "Not approved", "Invited" or "Cancelled".
Organization accounts see an Attending and Hosting switch, and open on Hosting.

## Rules and limits

- Note: up to 300 characters, kept only for pending and waitlisted registrations.
- One registration per person per event.
- Joining and leaving close at the event's start time, not its end.

## Where it lives

| Piece | Where |
| --- | --- |
| Screens | [`DetailedEvent.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/DetailedEvent.tsx), [`AttendingEvents.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/AttendingEvents.tsx) |
| Join logic in the browser | [`joinView.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/utils/joinView.ts) |
| API routes | `POST /events/:uid/join`, `DELETE /events/:uid/registration`, `GET /events/:uid/registration`, `GET /events/mine`, `GET /events/invitations` |
| Meeting link rule | [`event.presenter.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.presenter.ts) |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Tables | `event_registrations`, `event_invites`, `events` |

## Related

- [Access, approval, waitlist and invites](/events/access-approval-waitlist-invites/)
- [Organizer tools](/events/organizer-tools/)
- [Emails and notifications](/events/emails-and-notifications/)
