---
title: Creating an event
description: The four-step create form, what each step asks, draft versus publish requirements, cover image upload, page address rules and timezones.
sidebar:
  order: 2
---

An organization creates an event with a four-step form at `/organization/events/new`.
At the end it either publishes the event or saves it as a draft.

## What people can do

- Fill in the form step by step, or jump to any step with the stepper, so a draft can be filled in any order.
- See a live preview of the event while typing.
- Save as a draft at any step, or publish on the last step.
- Upload a cover image, which is sent straight to storage as soon as it is chosen.

## How it works

The four steps are:

| Step | Label | Asks for |
| --- | --- | --- |
| 1 | The basics | name, page address, description, kind, tags, cover image |
| 2 | Who can attend | access level, capacity, waitlist on or off |
| 3 | When and where | format, start and end date and time, timezone, venue or online platform and link |
| 4 | Review and publish | a check of everything, then Save as draft or Publish |

The optional detail fields (about, agenda, cost, what to bring, languages, minimum age, contact email, directions, link delivery, join requirements) are not asked at creation.
They are on the edit form.

Starting values: format Offline, country India, platform "Zoom Meeting", access open, waitlist on, and a timezone taken from the browser.
The start is the top of the hour a day and an hour from now, lasting one hour.

```mermaid
flowchart TD
    A[Open create form] --> B[Step 1 basics]
    B --> C[Step 2 who can attend]
    C --> D[Step 3 when and where]
    D --> E[Step 4 review]
    E --> F{Which button?}
    F -->|Save as draft| G[Draft rules checked]
    F -->|Publish| H[Publish rules checked]
    G --> I[POST /events/create with status draft]
    H --> J[POST /events/create]
    I --> K[Go to My Events, Drafts]
    J --> L[Go to the event page]
```

1. The form checks the fields in the browser for the button pressed.
2. The browser turns each date and clock time into an exact moment using the event's timezone.
3. The browser sends `POST /events/create`.
   Empty optional fields are left out, and only the chosen format's fields are sent.
4. The API checks the schema and the cross-field rules, then confirms the address is free (409 if not) and that the caller is an organization with a name.
5. The event row is inserted.
   If two people claim the same address at once, only one insert wins and the other gets a 409.
6. On success the browser opens `/events/<uid>`, or the Drafts list for a draft.

Next on steps 1 to 3 stays on the step while it is missing something publishing needs.

### Cover image upload

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant S as Storage
    B->>A: POST /uploads/event-covers type and size
    A-->>B: Upload ticket
    B->>S: Send the image file
    S-->>B: https link of the image
    B->>A: POST /events/create with the link
```

1. When a file is chosen, the browser checks it is a PNG, JPEG, WebP or GIF of at most 5 MB.
2. It asks the API for an upload ticket.
   Only organization accounts get one.
3. In production the ticket is a short-lived Vercel Blob client token, valid for 10 minutes, limited to that file name, type and size.
4. In development and test the ticket is a signed `PUT /uploads/local/:token` address on the API itself.
5. The browser sends the file to the place the ticket names.
6. The form keeps only the resulting https link.
   The image is never part of the event JSON.

### Page address (uid)

- The address is the event's public path, `/events/<uid>`.
- It is filled in from the name until the organizer edits it by hand: lowercase, runs of other characters become a single hyphen.
- It must be lowercase letters and numbers joined by single hyphens.
- These words are reserved and refused: `mine`, `new`, `create`, `edit`, `admin`, `api`.
- It must be unused, otherwise 409.
- It never changes after creation, because registrations and invites point at it.

### Timezone

- The form has a timezone picker listing the browser's known IANA zones, starting from the browser's own.
- The date and time pickers are read in the event's timezone, not the browser's.
- Start and end are stored as exact moments.
  The timezone says which clock the organizer meant.
- Event pages show the event's own time, and the viewer's own time beside it when different.
  Emails use the event's timezone.
- The API accepts only full `Area/Location` names or `UTC`, never short names such as `IST`.

## Rules and limits

| | Save as draft | Publish |
| --- | --- | --- |
| Name | required, 10 to 80 characters | same |
| Page address | required | same |
| Format | required | same |
| Start and end | required, start in the future, end after start | same |
| Description | optional, up to 200 | required, 20 to 200 |
| Cover image | optional | required |
| Kind | optional | required by the form |
| Venue or platform fields | optional, but valid if given | required for the format |
| Everything filled in | must pass its length and format rules | same |

- Creating events and requesting cover upload tickets are rate limited per account.
- Tags: up to 8, each up to 30 characters, lowercased and de-duplicated.
- Capacity: a whole number from 1 to 100000, or empty for no limit.
- A meeting link must start with `http://` or `https://`.
- A cover must be an https link.
  Image data pasted in as `data:` is refused.
- Leaving the form with unsaved changes asks for confirmation.

## Where it lives

| Piece | Where |
| --- | --- |
| Screen | [`CreateEvents.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/components/CreateEvents.tsx) at `/organization/events/new` |
| Payload builder | [`buildEventChanges.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/utils/buildEventChanges.ts) |
| Browser checks | [`validateEvent.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/utils/validateEvent.ts) |
| Cover upload | [`uploadCoverImage.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/events/utils/uploadCoverImage.ts), [`upload.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/uploads/upload.service.ts) |
| API routes | `POST /events/create`, `POST /uploads/event-covers`, `PUT /uploads/local/:token` |
| Validation | [`event.validation.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.validation.ts) |
| Service | [`event.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.service.ts) |
| Table | `events` |

## Related

- [Drafts and publishing](/events/drafts-and-publishing/)
- [Event data reference](/events/event-data/)
- [Screens](/events/screens/)
