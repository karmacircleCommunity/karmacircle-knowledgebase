---
title: Directory and public profile
description: How the organization directory searches, filters and sorts, and what a public organization profile shows.
sidebar:
  order: 3
---

The directory lists every live organization.
Opening a card shows that organization's public profile.
Both are open to people who are not signed in.

## What people can do

- Search by name, description or city, with suggestions as they type.
- Filter by cause.
- Scroll to load more organizations.
- Open a profile, follow the organization, visit its website and social links, see its events, and use the Support button if it is switched on.
- An organization owner opening their own profile sees an "Edit organization" link and no Follow button.

## How it works

```mermaid
flowchart TD
    A[Directory page] --> B["GET<br/>/organizations"]
    B --> C["Live only,<br/>filtered, sorted"]
    C --> D["Cards in<br/>pages of 12"]
    D --> E[Open profile]
    E --> F["GET<br/>/organizations/handle"]
    F --> G[Profile sections]
```

1. The directory page requests `GET /organizations` with `search`, `domain`, `page` and `limit` (12 per page, loaded as the visitor scrolls).
2. The API keeps only organizations with `status = live`, applies the filters, sorts, and returns `{ data, pagination }` of public organizations.
3. The page renders cards.
   Each card shows the cover (or a coloured gradient), name, the first paragraph of the description, city, "Since" followed by the year the record was created, and three figures: Followers, Team and Focus areas.
4. Opening a card requests `GET /organizations/:handle`.
   A draft and an unknown handle both answer `404`, so visitors cannot tell the two apart.
5. When the profile loads, the page records a view (see [Follows and analytics](/organizations/follows-and-analytics/)).

### Search, filters and sort

| Control | Behaviour |
| --- | --- |
| Search | Case-insensitive partial match on `name`, `description` and `city`. Typing a part of a word still matches. |
| Cause filter | Matches organizations whose `domains` list contains the chosen cause. |
| Tag filter | The API accepts `tag`; the web directory does not show a control for it. |
| Suggestions | Up to 6 names from the current results appear under the search box; picking one opens that profile. |
| Sort | Fixed: support switched on first, then verified, then newest, with `id` as the tie-breaker so pages never repeat or skip a row. |

### Featured strip

When no search text and no cause filter is set, the first two organizations among the loaded results that have support switched on appear in a larger row above the grid, each with a "Featured" pill.
They are not repeated in the grid below.

### Public profile sections

| Section | Content |
| --- | --- |
| Header | Cover and logo (a monogram when there is no logo), name, verified tick, first paragraph of the description, city, "Since" year, team size |
| Actions | Follow (hidden for the owner), website link, social icons for the links that are set |
| Stats strip | Team, Followers, Focus areas, "Funds raised (stated)" when the owner entered a figure, "Raised via KarmaCircle" when it is above zero |
| About us | Shown when the description has more than one paragraph; otherwise a "What we work on" list of causes |
| Our team | The `leadership` list, when set |
| Events hosted | The organization's published events, grouped into upcoming and past |
| Back (organization name) | A support card with the Support button when support is switched on. `?support=1` on the URL opens the support window. |
| Get in touch | Address (street, city, state), contact email, and the map embed when set |

Contact phone, owner email and the member list never appear on a public profile.

## Rules and limits

- Only `live` organizations are listed or returned publicly.
- `limit` is 1 to 100 (default 20 on the API, 12 on the web page); `page` starts at 1.
- "Since" is the year of the organization record's creation date.
- "Funds raised (stated)" is a figure typed by the organization and labelled as such.
  "Raised via KarmaCircle" is counted from verified payments (see [Supporting an organization](/payments/supporting-an-organization/)).

## Where it lives

| Piece | Where |
| --- | --- |
| Directory screen | [`Organizations.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/pages/Organizations.tsx) at `/organizations` |
| Card | [`OrganizationCard.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/components/OrganizationCard.tsx) |
| Profile screen | [`OrganizationProfile.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/pages/OrganizationProfile.tsx) at `/organization/:userName` |
| Display mapping | [`toDisplayOrganization.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/utils/toDisplayOrganization.ts) |
| API routes | `GET /organizations`, `GET /organizations/:handle` |
| Service | [`organization.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.service.ts) (`findLive`, `toPublic`) |
| Table | `organizations` |

## Related

- [Organizations overview](/organizations/overview/)
- [Follows and analytics](/organizations/follows-and-analytics/)
- [Setup and editing](/organizations/setup-and-editing/)
- [Supporting an organization](/payments/supporting-an-organization/)
- [Discovering events](/events/discovering-events/)
