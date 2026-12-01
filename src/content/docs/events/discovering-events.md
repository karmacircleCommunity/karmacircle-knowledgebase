---
title: Discovering events
description: The public events directory, its Upcoming and Past split, search, filters and paging, and what the event page shows.
sidebar:
  order: 11
---

Anyone, signed in or not, can browse events at `/events` and open any published or cancelled event.

## What people can do

- Browse upcoming or past events.
- Search by event name, city, organizer name or tag.
- Filter by access level, format and kind.
- Open an event page to read the details, join, add it to a calendar, or share it.

## How it works

```mermaid
flowchart TD
    A[Open /events] --> B[GET /events, Upcoming, page 1]
    B --> C[Grid of 12 cards]
    C --> D{Action}
    D -->|Type in search| E[Wait 300 ms, ask again]
    D -->|Filters, Apply| F[Ask again with new filters]
    D -->|Scroll to the end| G[Load the next 12]
    D -->|Click a card| H[GET /events?uid=...]
    H --> I[Event page]
```

1. The page asks `GET /events` with `period=upcoming` and 12 events per page.
2. Search is sent about 300 ms after typing stops.
   The previous cards stay on screen while the new ones load.
3. The Filters button opens one menu with three groups.
   Choices apply together when Apply filters is pressed.
4. The next page loads itself as the end of the grid nears (endless scroll), with card placeholders meanwhile.
5. The count above the grid is the API's own total, not the number of cards loaded.
6. A card opens `/events/<uid>`, which asks `GET /events?uid=<uid>`.

### Upcoming and Past

- The split uses the end time, not the start.
  An event stays Upcoming until it ends, so one running now is Upcoming.
- Upcoming is sorted soonest first, Past most recent first.
- Events starting at the same moment keep the order they were created in, so a page never repeats or skips an event.
- Drafts never appear in the directory.
- Cancelled events do appear, with a Cancelled label and a greyed cover.

### Search and filters

| Control | What it does |
| --- | --- |
| Search | case-insensitive text match on event name, city, host name and tags |
| When | Upcoming or Past |
| Access and format | one choice from: All formats, Open to all, Approval required, Invite only, Online, Offline, Hybrid. Picking one clears the others, so access and format cannot be combined here |
| Kind | all kinds, or one of the seven kinds |

The API also accepts `mode`, `type` and `access` together.
Without `period`, `GET /events` returns upcoming and past together.

### The event page

The page asks the API for one event.
A draft opens only for its own organization, and for anyone else the event is not found.
A cancelled event opens normally.

Sections, each shown only when it has content:

| Section | Contents |
| --- | --- |
| Hero | cover, title, hosted-by link, badges such as Cancelled, Happening now, Completed and Government-backed |
| About this event | the long description |
| The details | cost, attendance and spots left, language, who can come, and the calendar links |
| How the day runs | the agenda |
| Where it is and how to join | venue with a map search link, directions, meeting link (for the host and people going), how the link is delivered, what to have ready |
| What to bring | the list |
| Join panel | the join control, Share, an Ask link to the contact email, start time |
| Hosted by | the organization, with a link to its profile |
| Fundraiser | purpose, goal and raised, and a Contribute button that opens the organization's support flow. Appears only for events with fundraiser data |

On a phone, the join panel comes first and a fixed action bar follows the page.

### Calendar links and share

- Add to Google Calendar opens a prefilled Google Calendar entry.
- Download for other calendars saves an `.ics` file that Apple Calendar, Outlook and most other apps open.
- Both are built in the browser from the event the page already has.
  No extra request is made.
- They are hidden for a cancelled event, a draft and an event that has ended.
- An online entry carries the meeting link only when the viewer was sent one.
- Share opens the phone's share sheet where there is one, and otherwise copies the link.

## Rules and limits

- Page size in the web app is 12.
  The API allows 1 to 100 per page, 20 by default.
- Search text is capped at 100 characters.
- The meeting link is never in the public response.
- Times show in the event's own timezone, with the viewer's own beside it when different.

## Where it lives

| Piece | Where |
| --- | --- |
| Directory | [`Events.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/Events.tsx) at `/events` |
| Event page | [`DetailedEvent.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/pages/DetailedEvent.tsx) at `/events/:eventId` |
| Calendar links | [`calendarLinks.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/utils/calendarLinks.ts) |
| API routes | `GET /events`, `GET /events?uid=` |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) (`findAll`) |
| Table | `events` |

## Related

- [Joining and attending](/events/rsvp-and-attending/)
- [Event data reference](/events/event-data/)
- [Screens](/events/screens/)
