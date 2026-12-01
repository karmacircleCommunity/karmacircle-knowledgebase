---
title: Pages and routes
description: Every page of the KarmaCircle web app, what it shows, and who can open it.
sidebar:
  order: 1
---

The web app is a single-page React app with a flat list of routes.
Every page draws its own navbar and footer; there are no shared layout routes.
This page lists each routed page and how people move between the main ones.

## What people can do

- Browse organizations and events without an account.
- Sign in or sign up with one email-first page.
- Set up a profile, as an individual or as an organization.
- Join events, and create and manage events as an organization.
- Open a dashboard as an organization with a finished profile.

## All routed pages

The route list is [routesConfig.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/routes/routesConfig.tsx).
"Signed out only" means a signed-in person is sent to `/`.
"Signed in" means a signed-out person is sent to `/auth/signin`.

| Path | What the user sees and does | Who can see it |
| --- | --- | --- |
| `/` | The landing page. See [Home page](/web-app/home-page/). It also finishes a Google sign-in when the sign-in cookie is present. | Anyone |
| `/auth/signin` and `/auth/signup` | The same email-first page. It checks whether the email already has an account and shows sign in or sign up to match. Both paths are kept so old links work. | Signed out only |
| `/auth/forgot-password` | Ask for a password reset email. | Signed out only |
| `/auth/reset-password/:token` | Set a new password from the emailed link. | Signed out only |
| `/user/setup` | An individual edits their profile. | Signed in |
| `/organizations` | The organization directory, with search and filters. | Anyone |
| `/organization/:userName` | One organization's public profile. People can follow it and support it. | Anyone |
| `/organization/setup` | The setup wizard for an organization's profile. Anyone else sees a note that the page is for organization accounts. | Organization accounts |
| `/dashboard` | The organization workspace: profile completeness, metrics, a views chart, followers, hosted events and support received. It refreshes every 60 seconds. An account that is not an organization with a live profile sees a panel explaining what is needed. | Organization accounts with a live profile |
| `/events` | The event directory, with filters and endless scroll. | Anyone |
| `/events/:eventId` | One event: details, join or leave, calendar links. | Anyone |
| `/events/mine` | My Events, with Attending and Hosting tabs. | Signed in |
| `/organization/events/new` | Create an event. | Signed in, organization accounts |
| `/organization/events/:eventId/edit` | Edit an event. | Signed in, organization accounts |
| `/organization/events/:eventId/attendees` | See attendees, approve or decline requests, check people in, invite, export. | Signed in, organization accounts |
| `/organization/events` | Old address. It redirects to My Events on the Hosting tab. | Anyone, then as My Events |
| `/brand` | Redirects to [brand.karmacircle.org](https://brand.karmacircle.org). | Anyone |
| `*` | The 404 page, with navbar and footer. | Anyone |

`:eventId` is the event's public `uid`.
`:userName` is the organization's handle.

## How it works

Every page except `/` is lazy-loaded, so its code downloads the first time someone opens it.
The diagram shows how people move between the main pages.

Public pages, sign-in and organization setup.

```mermaid
flowchart TD
    Home["/ Home"]
    Auth["Sign in<br/>or sign up"]
    Orgs["/organizations"]
    OrgPage["Organization<br/>profile"]
    Events["/events"]
    EventPage["Event page"]
    OrgSetup["/organization/<br/>setup"]

    Home --> Auth
    Home --> Orgs
    Home --> Events
    Orgs --> OrgPage
    Events --> EventPage
    EventPage -->|"Join,<br/>signed out"| Auth
    Auth -->|"Signed in,<br/>no return page"| Home
    Auth -->|"New<br/>organization"| OrgSetup
```

Signed-in pages and event hosting.

```mermaid
flowchart TD
    Home["/ Home"]
    OrgSetup["/organization/<br/>setup"]
    ProfileSetup["/user/setup"]
    Mine["/events/mine"]
    Dash["/dashboard"]
    EventPage["Event page"]
    Create["Create or<br/>edit event"]
    Attendees["Attendees"]

    Home --> ProfileSetup
    Home --> Mine
    Home --> Dash
    Mine --> EventPage
    Mine -->|"Hosting"| Create
    Create --> Attendees
    Dash --> Create
    OrgSetup --> Dash
```

1. The navbar links to Organizations and Events from every page.
2. A signed-in menu adds My Events, and Edit profile (individuals) or Dashboard (organizations).
3. A draft organization also gets a "Finish setting up" entry that resumes `/organization/setup`.
4. A signed-out person who presses Join on an event is sent to sign in.

## Rules and limits

- Route guards are `RequireSignIn` and `DonotRenderWhenLoggedIn`.
  See [State and session](/web-app/state-and-session/).
- Organization-only checks happen inside the page, not in the route list.
- The route list holds only routed pages.
  Files in the repo that no route reaches are not part of the product.

## Where it lives

| Piece | Where |
| --- | --- |
| Route list | [`apps/web/src/app/routes/routesConfig.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/routes/routesConfig.tsx) |
| Lazy imports | [`apps/web/src/app/routes/route.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/routes/route.ts) |
| Router and layout shell | [`apps/web/src/app/App.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/App.tsx) |
| Organization gate | [`OrganizationSetupGate.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/organizations/components/OrganizationSetupGate.tsx) |

## Related

- [Home page](/web-app/home-page/)
- [State and session](/web-app/state-and-session/)
- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
