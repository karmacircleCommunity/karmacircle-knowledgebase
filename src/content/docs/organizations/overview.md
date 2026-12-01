---
title: Organizations overview
description: What an organization is on KarmaCircle, when it is visible to the public, and which pages belong to it.
sidebar:
  order: 1
---

An organization is a club, trust, charity or community group with its own public profile on KarmaCircle.
It is created together with an organization login, stays hidden until its basic details are filled in, and then appears in the public directory.

## What people can do

- Organization owners fill in a profile, publish it by completing the required details, and keep it up to date from an editor.
- Anyone can browse the directory, filter it, and open a public profile without signing in.
- Signed-in people can follow an organization.
- Organizations with support switched on can receive support payments (see [Supporting an organization](/payments/supporting-an-organization/)).
- Owners see their followers, events, support received and profile views on a dashboard.

## How it works

An organization record has a status.
It starts as `draft` and becomes `live` on the first save that fills in every required detail.

```mermaid
stateDiagram-v2
    [*] --> draft: account created
    draft --> draft: save with details missing
    draft --> live: save completes required details
    live --> live: edits
```

1. Signing up as an organization creates the login and an empty `draft` organization in one step.
2. A draft is hidden: it is not in the directory, its public page answers "not found", and it cannot be followed or supported, and no views are counted.
3. The save that fills `description`, `tag`, `domains`, `teamSize` and `city` publishes it automatically.
4. Publishing is one-way through the organization's own routes.
   Editing a live organization keeps it live.

The table `organizations` also allows a third status, `suspended`, and a `verified` flag.
Neither can be set through the organization's own routes.
A verified organization shows a tick on its profile and is ranked above unverified ones in the directory.

### Public and private fields

The API decides what is public in one place, `toPublic` and `toPrivate` in the organization service.

| Visible to everyone | Visible only to the owner |
| --- | --- |
| Name, handle, type (tag), causes (domains), description, team size | Owner email |
| City, state, address, map embed | Contact phone |
| Website, contact email, logo, cover, gallery, social links, team list | Member list (`members`) |
| Whether support is on, stated funds raised and goal, amount raised via KarmaCircle | Status (`draft` or `live`), the list of missing required fields |
| Follower count, verified flag, created date | |

## Rules and limits

- The handle is the organization's address on the site (`/organization/<handle>`).
  It is unique and no route changes it.
- Only accounts of type organization can read or edit an organization through `GET` and `PATCH /organizations/me`.
- Required to publish: `description`, `tag`, `domains` (at least one), `teamSize`, `city`.
  The name is always present from sign-up.
  A logo is not required.

## Map of pages

| Page | Route | What it is |
| --- | --- | --- |
| Directory | `/organizations` | Search and browse live organizations. See [Directory and public profile](/organizations/directory-and-profile/). |
| Public profile | `/organization/:userName` | One organization's page. |
| Setup and editor | `/organization/setup` | Setup wizard while draft, profile editor once live. See [Setup and editing](/organizations/setup-and-editing/). |
| Dashboard | `/dashboard` | Owner metrics. See [Owner dashboard](/organizations/dashboard/). |

## Not built yet

- A shop for organizations.

## Where it lives

| Piece | Where |
| --- | --- |
| Web screens | [`apps/web/src/features/organizations`](https://github.com/karmacircleCommunity/KarmaCircle/tree/main/apps/web/src/features/organizations) |
| API routes | [`organization.routes.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.routes.ts) under `/organizations` |
| Service | [`organization.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.service.ts) |
| Tables | `organizations`, `organization_follows`, `organization_analytics_events`, `organization_view_daily` |

## Related

- [Setup and editing](/organizations/setup-and-editing/)
- [Directory and public profile](/organizations/directory-and-profile/)
- [Follows and analytics](/organizations/follows-and-analytics/)
- [Owner dashboard](/organizations/dashboard/)
- [Organization data](/organizations/organization-data/)
- [Supporting an organization](/payments/supporting-an-organization/)
