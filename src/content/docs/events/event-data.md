---
title: Event data reference
description: Every field of an event, grouped, with type, limits and what is required for a draft or to publish, plus the registration and invite records.
sidebar:
  order: 10
---

This is the exact shape of an event, for people and tools that need the names.
The source of truth is the Drizzle model and the Zod schemas in the API.

## What people can do

- Look up what a field is called, its type and limit.
- See which fields a draft needs and which fields publishing needs.

## How it works

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ EVENTS : hosts
    EVENTS ||--o{ EVENT_REGISTRATIONS : has
    EVENTS ||--o{ EVENT_INVITES : has
    USERS ||--o{ EVENT_REGISTRATIONS : makes
```

An event belongs to one organization (`organizerHandle`).
Each person has at most one registration per event.
Each invited email has at most one invite per event.

## Rules and limits

"Draft" means required to save a draft.
"Publish" means required to publish.
A dash means optional.

### Basics

| Field | Type | Draft | Publish | Limits |
| --- | --- | --- | --- | --- |
| `uid` | text, unique | yes | yes | lowercase letters and numbers joined by single hyphens. Not `mine`, `new`, `create`, `edit`, `admin` or `api`. Never changes. Sent on create only. |
| `name` | text | yes | yes | 10 to 80 characters |
| `description` | text | - | yes | up to 200, at least 20 to publish |
| `coverImage` | text, https link | - | yes | up to 2048 characters. `data:` links refused |
| `eventType` | one of the seven kinds | - | form requires it | `volunteering`, `fundraiser`, `workshop`, `awareness`, `meetup`, `cultural`, `other` |
| `tags` | list of text | - | - | up to 8, each up to 30, lowercased, de-duplicated |

### When and where

| Field | Type | Draft | Publish | Limits |
| --- | --- | --- | --- | --- |
| `mode` | `Online`, `Offline` or `Hybrid` | yes | yes | |
| `startTime` | timestamp | yes | yes | must be in the future when set or moved |
| `endTime` | timestamp | yes | yes | after `startTime` |
| `startDate` | timestamp | yes | yes | the day of the start |
| `endDate` | timestamp | yes | yes | the day of the end |
| `timezone` | IANA name | - | - | up to 64 characters, `Area/Location` or `UTC`. Optional in the API, always sent by the web form |
| `address` | text | - | Offline, Hybrid | up to 200 |
| `city` | text | - | Offline, Hybrid | up to 100 |
| `state` | text | - | Offline, Hybrid | up to 100 |
| `country` | text | - | Offline, Hybrid | up to 100 |
| `mapIframe` | text | - | - | not shown on event pages |
| `platform` | text | - | Online, Hybrid | up to 60 |
| `platformLink` | text | - | Online, Hybrid | up to 2048, must start with `http://` or `https://`. Visible only to the host and people going |

### Access

| Field | Type | Default | Limits |
| --- | --- | --- | --- |
| `access` | `open`, `approval` or `invite` | `open` | |
| `waitlistEnabled` | boolean | true | |
| `capacity` | integer | none | 1 to 100000. `null` on edit removes it. Soft limit |
| `registrationCount` | integer | 0 | set by the server. Counts people going only |

### Optional details

All optional, on the edit form.
`null` removes a single value and `[]` clears a list on edit.

| Field | Type | Limits |
| --- | --- | --- |
| `about` | list of text, one paragraph each | up to 20 paragraphs, 4000 characters each |
| `agenda` | list of `{ time, title, detail }` | up to 30 items. time up to 30, title up to 100, detail up to 200. Times are plain text, not moments |
| `bringAlong` | list of text | up to 20 items, 100 characters each |
| `languages` | list of text | up to 10 items, 40 characters each |
| `cost` | `{ amount, currency, note }` | amount above 0 and up to 10,000,000. currency is three letters such as `INR`. note up to 200. Absent means free |
| `minimumAge` | integer | 1 to 120 |
| `contactEmail` | text | valid email, up to 254. Shown on the join panel |
| `gettingThere` | text | up to 500. Offline and Hybrid |
| `linkDelivery` | text | up to 300. Online and Hybrid |
| `joinRequirements` | text | up to 300. Online and Hybrid |

### Set by the server

| Field | Notes |
| --- | --- |
| `id` | UUID |
| `hostUsername`, `hostName` | snapshot of the host at creation |
| `organizerHandle` | the owning organization, set from the signed-in host, never by the client |
| `status` | `draft`, `published` or `cancelled`. Default `published` in the table |
| `cancelledAt` | set on cancel, never cleared |
| `version` | goes up on every status or field change. Joining and leaving leave it alone |
| `isGovernmentSponsored` | a badge set only by seed data or SQL, not by organizers |
| `fundraiser` | `{ purpose, goal, raised, currency, supporters }`. Shown read-only, set only by seed data today |
| `isDemo` | marks demo data |
| `createdAt`, `updatedAt` | timestamps |

### Registration record (`event_registrations`)

| Field | Notes |
| --- | --- |
| `id`, `eventUid`, `userId` | one row per person per event |
| `attendeeEmail`, `attendeeName` | snapshot when they registered |
| `status` | `going`, `pending`, `waitlisted` or `declined`. Default `going` |
| `note` | up to 300 characters, kept for pending and waitlisted |
| `decidedAt` | when the organizer last approved or declined |
| `checkedInAt` | set by the organizer |
| `isDemo`, `createdAt`, `updatedAt` | |

### Invite record (`event_invites`)

| Field | Notes |
| --- | --- |
| `id`, `eventUid` | one row per email per event |
| `email` | lowercased |
| `invitedBy` | email of the organization account that sent it |
| `usedAt` | set when the person registers through it |
| `createdAt`, `updatedAt` | |

### Other limits

- At most 200 invites per event, 50 per request.
- Directory search text is capped at 100 characters.
- Cover images: PNG, JPEG, WebP or GIF, up to 5 MB.

## Where it lives

| Piece | Where |
| --- | --- |
| Model | [`event.model.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.model.ts) |
| Limits | [`event.constants.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.constants.ts) |
| Validation | [`event.validation.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.validation.ts) |
| Response shape | [`event.presenter.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/events/event.presenter.ts) |
| Tables | `events`, `event_registrations`, `event_invites` |

## Related

- [Creating an event](/events/creating-an-event/)
- [Drafts and publishing](/events/drafts-and-publishing/)
- [Events overview](/events/overview/)
- [Database](/platform/database/)
