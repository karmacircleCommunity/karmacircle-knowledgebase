---
title: Access, approval, waitlist and invites
description: How open, approval and invite-only events work, how capacity and the waitlist behave, and how organizers invite and revoke by email.
sidebar:
  order: 6
---

Three settings decide who gets a place: the access level, the capacity with its waitlist switch, and invitations.

## What people can do

- Organizers choose open, approval or invite-only access for each event.
- Organizers set a capacity, or leave it empty for no limit, and turn the waitlist on or off.
- Organizers invite people by email and take unused invitations back.
- People join, ask, wait or accept an invitation according to those settings.

## How it works

This is what happens when someone joins:

```mermaid
flowchart TD
    A[Person joins] --> B{"Event open<br/>to joining?"}
    B -->|No| X[Refused]
    B -->|Yes| C{"Already<br/>registered?"}
    C -->|Yes| R["See the next<br/>diagram"]
    C -->|No| D{"Invite-only and<br/>not invited?"}
    D -->|Yes| X
    D -->|No| E{Invited?}
    E -->|Yes| G2["Going, capacity<br/>ignored"]
    E -->|No| F{Event full?}
    F -->|"Yes, waitlist on"| W[Waitlisted]
    F -->|"Yes, waitlist off"| X
    F -->|No| H{Access level}
    H -->|open| G3[Going]
    H -->|approval| P[Pending]
```

"Open to joining" means the event is published, has not started, and the person is not its host.
Someone who already has a registration is handled like this:

```mermaid
flowchart TD
    C[Already registered] --> Q{Current standing}
    Q -->|"Invited,<br/>not going"| G1["Going,<br/>invite used"]
    Q -->|"Declined,<br/>no invite"| X2["Refused,<br/>not approved"]
    Q -->|Otherwise| S["Keeps current<br/>standing"]
```

1. A refusal comes first for a cancelled event, one that has started, a draft, or the hosting organization.
2. An existing registration is kept, except that an invitation moves a pending, waitlisted or declined person to going.
3. A declined person with no invitation gets 403 and cannot ask again.
4. On an invite-only event, anyone without an invitation gets 403.
5. An invited person goes straight to going on any level, past the capacity.
6. Otherwise a full event waitlists the person, or answers 409 when the waitlist is off.
7. Otherwise an open event makes the person going and an approval event makes them pending.

On an approval event the organizer then approves (going) or declines each pending person.
A waitlisted person is moved up by the organizer with Move up, which is the same approve action.

### Inviting

1. The organizer opens the attendee page.
   The invite box shows on approval and invite-only events.
2. They type or paste email addresses and send.
3. Addresses are lowercased and de-duplicated.
4. Each new address gets a row in `event_invites` and one invitation email.
5. Addresses already invited, or already registered, are skipped and reported back.
6. When the invited person joins, the invite is marked used.

### Revoking

- The organizer can remove an invite that has not been used.
- A used invite cannot be revoked (409).
- Declining records the registration as declined, frees a spot if the person was going, clears their check-in and emails them.

## Rules and limits

- Capacity is soft.
  Invited people and the organizer's own approvals can go past it.
- Capacity ranges from 1 to 100000.
  Empty means no limit.
- Capacity cannot be set below the number of people already going.
- Only people going count toward capacity.
  Pending, waitlisted and declined do not.
- Waitlist on or off is set per event, on by default.
  With it off, a full event refuses the next person.
- Invites: up to 50 addresses per request, up to 200 per event.
- Invitations have a daily limit.
  Going over answers 429 and nothing is saved.
- Invites need a published event that has not started and is not cancelled.
  A draft, cancelled, started or ended event answers 409.
- Invited people see the event under My Events, Attending, Invited until they join.

## Where it lives

| Piece | Where |
| --- | --- |
| Access options | [`eventAccess.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/constants/eventAccess.ts) |
| Invite box | [`EventInvitePanel.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/EventInvitePanel.tsx) |
| API routes | `POST /events/:uid/join`, `POST /events/:uid/attendees/:registrationId/approve`, `POST /events/:uid/attendees/:registrationId/decline`, `GET` and `POST /events/:uid/invites`, `DELETE /events/:uid/invites/:inviteId` |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Constants | [`event.constants.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.constants.ts) |
| Tables | `events` (`access`, `waitlist_enabled`, `capacity`, `registration_count`), `event_registrations`, `event_invites` |

## Related

- [Joining and attending](/events/rsvp-and-attending/)
- [Organizer tools](/events/organizer-tools/)
- [Emails and notifications](/events/emails-and-notifications/)
