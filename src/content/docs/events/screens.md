---
title: Screens
description: Each events screen described in words, with its route, who can open it and what it shows.
sidebar:
  order: 12
---

This page describes each events screen in words, with its route.

Screenshots will be added.

## What people can do

Use this page to find which screen does what, and which address opens it.

## How it works

```mermaid
flowchart TD
    L["/events<br/>list"] --> D["/events/:eventId<br/>detail"]
    D --> M["/events/mine"]
    M --> N["/organization/<br/>events/new"]
    M --> E["/organization/<br/>events/:eventId/<br/>edit"]
    M --> T["/organization/<br/>events/:eventId/<br/>attendees"]
    N --> D
    E --> M
```

### Events list

- Route: `/events`.
  Open to everyone.
- A heading, a search box, a Filters button, a count line and a grid of event cards in one, two or three columns.
- Each card shows the cover, a date badge, access and Government-backed badges, the title, host, place or online label, and a Cancelled label when it applies.
- Organization accounts that are signed in also see a create event control.
- The grid loads 12 cards at a time as you scroll, with placeholders while loading.
- Filters: When, Access and format, Kind.
  See [Discovering events](/events/discovering-events/).

### Event detail

- Route: `/events/:eventId`, where the id is the event's page address.
  Open to everyone.
- A hero with the cover, title, host and badges.
- Then About, The details (with calendar buttons), How the day runs, Where it is and how to join, and What to bring, each shown only when it has content.
- A side panel with the join control, Share, Ask, the Hosted by card and, for some events, the fundraiser panel.
- A banner reads "This is a draft. Only you can see this page." when the owner opens a draft.
- A dialog asks for the optional note when asking to join, and another confirms leaving.
- On a phone a fixed action bar carries the join control.
- Missing events show a not-found message.
  A failed load offers Try again.

### Create form

- Route: `/organization/events/new`.
  Needs sign-in and an organization account.
- Four steps in a stepper: The basics, Who can attend, When and where, Review and publish.
- A live preview of the event sits beside the form on wide screens.
- Buttons: Back or Cancel, Save as draft, Next, and Publish on the last step.
- Details are on [Creating an event](/events/creating-an-event/).

### Edit form

- Route: `/organization/events/:eventId/edit`.
  Needs sign-in, and only the hosting organization can use it.
- The same form as create, in four sections: Basics, Attendance, Date and place, More details.
- The page address is shown read-only.
- A published event shows a Save changes bar once something changed.
  A draft shows Save as draft and Publish.
- A cancelled or ended event shows a short explanation instead of the form.

### My Events

- Route: `/events/mine`.
  Needs sign-in.
- The address holds the view and the list, for example `?tab=hosting&show=drafts`, so Back and shared links return to the same place.
- Attending view, for every account: lists Upcoming, Past and Invited.
- Hosting view, for organization accounts, which open on it: lists Upcoming, Past and Drafts, a Create event button, and per-row actions.
- `/organization/events` redirects to the Hosting view.

### Attendees

- Route: `/organization/events/:eventId/attendees`.
  Needs sign-in, and only the hosting organization can read it.
- A heading with the event name, totals, a search box and an Export CSV control.
- Tabs for Going, Requests, Waitlist and Declined where they apply.
- Each row shows the name, email, when they registered, any note, and the Check in, Approve, Move up or Decline buttons.
- An invite box on approval and invite-only events lists invitations and lets the organizer remove unused ones.

## Rules and limits

- Screens that need sign-in send a signed-out visitor to sign in.
- The API is the real gate for every organizer action.

## Where it lives

| Screen | Route | File |
| --- | --- | --- |
| Events list | `/events` | [`Events.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/Events.tsx) |
| Event detail | `/events/:eventId` | [`DetailedEvent.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/DetailedEvent.tsx) |
| Create form | `/organization/events/new` | [`CreateEvents.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/CreateEvents.tsx) |
| Edit form | `/organization/events/:eventId/edit` | [`EditEvent.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/EditEvent.tsx) |
| My Events | `/events/mine` | [`MyEvents.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/MyEvents.tsx) |
| Attendees | `/organization/events/:eventId/attendees` | [`EventAttendees.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/EventAttendees.tsx) |
| Route table | all of the above | [`routesConfig.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/routes/routesConfig.tsx) |

## Related

- [Events overview](/events/overview/)
- [Discovering events](/events/discovering-events/)
- [Organizer tools](/events/organizer-tools/)
