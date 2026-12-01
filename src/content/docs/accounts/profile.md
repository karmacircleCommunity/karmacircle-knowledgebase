---
title: Profile
description: The individual profile setup page, what can be edited, and which pages need sign-in.
sidebar:
  order: 5
---

An individual edits their profile on one page, `/user/setup`, that asks a few short questions one at a time.
Nothing on it is required.

## What people can do

- Open Edit profile from the navigation.
- Write a short bio.
- Set city and state, with suggestions and a "use my location" option.
- Add an address: line 1, line 2, country and pincode.
- Leave without saving using Close or Maybe later.

## How it works

```mermaid
flowchart TD
  A[Open Edit profile] --> B{Signed in?}
  B -- no --> C[Go to sign in]
  B -- yes --> D[Load own profile]
  D --> E[Bio]
  E --> F[City and state]
  F --> G[Address]
  G --> H[Save changes]
  H --> I[Back to home]
  E --> J[Close or Maybe later]
  J --> I
```

1. `/user/setup` loads the signed-in person's own profile with `GET /user/profile`.
2. The three questions fill a single form.
3. Save changes sends `PATCH /user/update`.
   Only the fields sent are written.
4. A failed save keeps the answers on screen so the person can retry.
5. Close and Maybe later discard unsaved changes and go home.

## Rules and limits

- The address is kept private and is not shown on a public profile.
  There is no public page for an individual.
- The API also accepts a name and a cover image, but this page does not show them.
- An address update replaces the whole saved address.
- Address suggestions appear only when an address-lookup key is configured; otherwise the address is plain text.

### Page guards

| Guard | What it does | Pages |
| --- | --- | --- |
| `RequireSignIn` | Sends a signed-out visitor to `/auth/signin`. | `/user/setup`, `/events/mine`, `/organization/events/new`, an event's edit page and attendee page |
| `DonotRenderWhenLoggedIn` | Sends a signed-in visitor to the home page. | `/auth/signin`, `/auth/signup`, `/auth/forgot-password`, `/auth/reset-password/:token` |

- `/dashboard` and `/organization/setup` have no route guard and handle a signed-out visitor themselves.
- `SessionBootstrap` checks the remembered sign-in with `GET /user/profile` when the app opens.
  A rejected session is cleared, but a network or server error keeps the person signed in.

## Where it lives

| Piece | Where |
| --- | --- |
| Screen | [ProfileSetup.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/onboarding-profile/pages/ProfileSetup.tsx) |
| Questions | [profileSetup.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/onboarding-profile/constants/profileSetup.ts) |
| Guards | [authentication/components](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/components) |
| API routes | `GET /user/profile`, `PATCH /user/update` |
| Service | [user.service.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/users/user.service.ts) |
| Table | `users` |

## Related

- [Account data](/accounts/account-data/)
- [Accounts overview](/accounts/overview/)
