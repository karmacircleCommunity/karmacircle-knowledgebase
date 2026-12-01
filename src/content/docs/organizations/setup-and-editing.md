---
title: Setup and editing
description: How an organization is created, the setup wizard that publishes it, and the editor used once it is live.
sidebar:
  order: 2
---

An organization owner fills in a short setup wizard to publish the profile, and later uses an editor to keep it current.
Both live at one address, `/organization/setup`.

## What people can do

- Start the wizard right after sign-up, or choose "Maybe later" and come back from the navbar or the dashboard prompt.
- Answer one question at a time and have each step saved as they go.
- Leave at any point with the close button, which saves the current step first.
- Edit a live profile in three sections with a live preview.

## How it works

```mermaid
flowchart TD
    A[Sign up as organization] --> B[Draft organization created]
    G[Google sign-up] --> H[Created on first visit]
    H --> C
    B --> C[Open setup wizard]
    C --> D[Answer step, save PATCH]
    D --> E{Required fields done?}
    E -- no --> C
    E -- yes --> F[Status becomes live]
    F --> I[Editor at same address]
```

1. Signing up as an organization (`POST /auth/signup`) creates the login and the draft organization in one transaction.
   The handle is taken from the account's username, and the name from the sign-up form.
2. An organization that signed up with Google has no organization row yet.
   `GET /organizations/me` and `GET /organizations/dashboard` create it on the first call (`findOrCreateForOwner`).
3. New organizations are sent to `/organization/setup`.
   A draft lands on an intro that offers to start now or later.
4. The wizard saves at the end of each step with `PATCH /organizations/me`.
   Each save sends only that step's fields, so an empty field on a later step cannot overwrite an earlier answer.
5. After every save the server re-checks the required list.
   If the organization is still a draft and nothing is missing, the same transaction sets `status` to `live`.
6. The wizard shows a "Your organization is live" message and opens the public profile.
   From then on `/organization/setup` shows the editor instead of the wizard.

### Wizard steps

| Step (URL `?step=`) | Questions | Fields |
| --- | --- | --- |
| About your work (`about`) | Name, what you do, kind of organization, causes (up to 5) | `name`, `description`, `tag`, `domains` |
| Your reach (`reach`) | Team size, where you are based | `teamSize`, `city`, `state` |
| Support through KarmaCircle (`presence`) | Accept direct support? | `sponsorship.enabled` |

The position is kept in the URL (`?step=about&q=2`), so Back and refresh keep the place.

### The live editor

The editor has three sections.

| Section | Fields |
| --- | --- |
| Profile basics | `name`, `tag`, `domains`, `description`, `teamSize` |
| Location and contact | `city`, `state`, `address`, `website`, `contactEmail`, `contactPhone` |
| Social profiles | Instagram, Facebook, X, LinkedIn, YouTube links |

A preview card beside the form updates as the owner types.
Saving sends all editor fields in one `PATCH /organizations/me`, then refreshes the cached profile.
A website typed without `https://` gets it added.

The editor does not yet edit the logo, cover, gallery, team list or funds figures.

### Taxonomy

Tags and causes are closed lists, so directory filters stay consistent.
The web app reads them from `GET /organizations/taxonomy` instead of keeping its own copy.

| Tags (`tag`, pick one) | Causes (`domains`, pick up to 5) |
| --- | --- |
| NGO | Animal welfare |
| Charity | Disaster relief |
| Foundation | Education |
| Club | Environment |
| Student group | Food and hunger |
| Community group | Healthcare |
| Trust | Livelihood |
| Self-help group | Women and children |
| | Elderly care |
| | Shelter |

## Rules and limits

| Field | Rule |
| --- | --- |
| `name` | 1 to 120 characters |
| `description` | up to 500 characters |
| `domains` | up to 5, each from the causes list |
| `teamSize` | whole number, 1 to 1,000,000 |
| `city`, `state` | up to 120 characters each |
| `address` | up to 200 characters |
| `website`, social links | a URL, or empty to clear |
| `contactEmail` | a valid email, or empty to clear |
| `contactPhone` | up to 30 characters, 7 to 15 digits, optional leading `+` |
| `logo`, `cover` | image links, up to 2000 characters |
| `gallery` | up to 12 entries, 2000 characters each |
| `leadership` | up to 8 people: name and title up to 80, bio up to 300, photo up to 2000 |
| `fundsRaised`, `fundsGoal` | numbers, 0 or more |

- The request schema is strict: unknown fields are rejected, and `status`, `verified`, `followers`, `handle` and `ownerEmail` cannot be sent.
- Every field is optional on a save, so partial progress is stored while the organization stays a draft.
- A non-organization account gets `403` from `/organizations/me`.

## Where it lives

| Piece | Where |
| --- | --- |
| Wizard page | [`OrganizationSetup.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/pages/OrganizationSetup.tsx) |
| Wizard steps as data | [`organizationSetup.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/constants/organizationSetup.ts) |
| Editor | [`OrganizationProfileEditor.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/components/OrganizationProfileEditor.tsx) |
| API routes | `GET /organizations/me`, `PATCH /organizations/me`, `GET /organizations/taxonomy` |
| Request schema | [`organization.validation.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.validation.ts) |
| Lists | [`organization.taxonomy.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.taxonomy.ts) |
| Service | [`organization.service.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/organizations/organization.service.ts) (`REQUIRED_FIELDS`, `updateForOwner`) |
| Table | `organizations` |

## Related

- [Organizations overview](/organizations/overview/)
- [Directory and public profile](/organizations/directory-and-profile/)
- [Organization data](/organizations/organization-data/)
- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
