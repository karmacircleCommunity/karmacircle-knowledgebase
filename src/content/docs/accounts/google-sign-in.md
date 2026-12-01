---
title: Google sign-in
description: How "Continue with Google" signs people in or creates their account.
sidebar:
  order: 3
---

People can use their Google account instead of a password.
KarmaCircle never sees their Google password.

## What people can do

- Press Continue with Google on the first step of the sign-in page.
- Land back in the app signed in, whether the account already existed or was just made.

## How it works

```mermaid
sequenceDiagram
  actor U as Visitor
  participant W as Web app
  participant A as API
  participant G as Google
  U->>W: Press Continue with Google
  W->>A: Ask for Google address
  A-->>W: Google URL
  W->>G: Open Google
  U->>G: Choose account
  G->>A: Callback with code
  A->>A: Find or create account
  A-->>W: Set cookie and redirect home
  W->>A: Fetch signed-in user
  A-->>W: User details
  W-->>U: Signed in
```

1. The button calls `GET /auth/google`, passing the chosen account type.
   The page also remembers any return path for this tab.
2. The browser leaves the site for Google and the visitor picks an account.
3. Google sends the browser back to `GET /auth/google/callback`.
4. The API reads the email and name Google shares, then finds the account by email.
   If none exists, it creates one with the chosen account type and a random password nobody knows.
5. The API sets the `Token` session cookie and redirects to the web app.
6. The home page notices a short-lived marker cookie, calls `GET /auth/login/success`, and stores the returned user.
7. The visitor goes back to the page they started from, if one was saved.

## Rules and limits

- Google must share an email address with the app.
- An existing account keeps its saved account type, whatever type was chosen on the button.
- A Google sign-up creates the account only.
  For an organization, the draft organization record is created the first time the account opens its setup page or dashboard (see [Setup and editing](/organizations/setup-and-editing/)).

## Where it lives

| Piece | Where |
| --- | --- |
| Button | [Auth.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/pages/Auth.tsx) |
| Completion on return | [Home.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/pages/Home.tsx) |
| API routes | `GET /auth/google`, `GET /auth/google/callback`, `GET /auth/login/success` |
| Google strategy | [passport.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/config/passport.ts) |
| Service | `findOrCreateGoogleUser` in [auth.service.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/auth/auth.service.ts) |
| Table | `users` |

## Related

- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
- [Accounts overview](/accounts/overview/)
- [Home page](/web-app/home-page/)
