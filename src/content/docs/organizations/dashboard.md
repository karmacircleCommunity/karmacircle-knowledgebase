---
title: Owner dashboard
description: Every number, chart and list on the organization owner's dashboard, and how often it refreshes.
sidebar:
  order: 5
---

The dashboard is the owner's private overview of their organization: followers, events, support received and profile reach.
It is at `/dashboard` and needs an organization account.

## What people can do

- See six headline numbers at a glance.
- Switch the profile-views chart between 7, 30 and 90 days.
- See the latest followers, hosted events and supporters.
- Jump to edit the profile, manage events, or open the public page.

## How it works

```mermaid
flowchart TD
    W["Dashboard<br/>page"] -->|every 60 s| A["GET<br/>/organizations/<br/>dashboard"]
    A --> O[Organization]
    A --> E["Hosted<br/>events"]
    A --> F["Followers<br/>and views"]
    A --> S["Paid support<br/>orders"]
    O --> R[One response]
    E --> R
    F --> R
    S --> R
    R --> W
```

1. The page requests `GET /organizations/dashboard`.
   The API answers `401` when signed out and `403` when the account is not an organization.
2. If the organization is still a draft, the page shows a prompt to finish the profile instead of the dashboard.
3. The API gathers events, follower and view activity, and support in parallel and returns one response.
4. The page asks again every 60 seconds.

### Header actions

| Action | Goes to |
| --- | --- |
| Edit organization profile | `/organization/setup` |
| View hosted events | the organization's events list |
| Open public page | `/organization/<handle>` |

### Overview card

Cover, logo, name, verified tick, description, type, city and state, team size, website and causes.
A **profile completeness** bar counts six highlights: description, logo, cover image, focus areas (tag and at least one cause), location, and a website or social link.
It names the next missing one and links to the editor.
Four small cards show contact email, contact phone, whether the Support button is on, and whether the public page is live.

### Metrics

| Tile | What it counts |
| --- | --- |
| Followers | Rows in `organization_follows` for this organization |
| Following | Organizations the owner's own account follows |
| Hosted events | The organization's events that are not drafts, all time |
| Registrations | Registrations across those events |
| Support received | Paid support orders |
| Profile views | Views in the last 30 days |

### Charts and lists

| Block | Content |
| --- | --- |
| Profile views chart | Daily views for 7, 30 or 90 days, with total, daily average and busiest day. Days with no views show as zero. |
| Your people | The 8 most recent followers with the date they followed. A follower with no name shows as "KarmaCircle member". |
| Hosted events | The 8 most recent events by start time, with date, mode or city, and registration count. |
| Support received | The total verified through KarmaCircle in rupees, the number of paid orders, and the latest paid supporters (up to 5 shown, from the latest 8 returned). A supporter who gave no name shows as "Anonymous supporter". |

The chart combines stored daily totals and live counts as described in [Follows and analytics](/organizations/follows-and-analytics/).

## Rules and limits

- The page refreshes every 60 seconds.
- Profile views count loads, not unique people, and days are UTC days.
- The profile views tile counts back 30 days from the moment of the request, while the chart counts whole UTC days.
- Amounts are shown in rupees (paise divided by 100, rounded down).

## Where it lives

| Piece | Where |
| --- | --- |
| Screen | [`Dashboard.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/dashboard/pages/Dashboard.tsx) |
| Chart | [`TrackSection.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/dashboard/components/TrackSection.tsx) |
| API route | `GET /organizations/dashboard` ([controller](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.controller.ts)) |
| Services | `findDashboardActivity` in [`organization.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.service.ts), `findHostedSummary` in the events service, `findSupportSummary` in [`payment.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/payments/payment.service.ts) |
| Tables | `organizations`, `organization_follows`, `organization_analytics_events`, `organization_view_daily`, `events`, `event_registrations`, `payment_orders` |

## Related

- [Follows and analytics](/organizations/follows-and-analytics/)
- [Supporting an organization](/payments/supporting-an-organization/)
- [Organizations overview](/organizations/overview/)
- [Organizer tools](/events/organizer-tools/)
