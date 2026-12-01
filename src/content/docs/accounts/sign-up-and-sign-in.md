---
title: Sign up and sign in
description: The single email-first page that signs people in or creates their account.
sidebar:
  order: 2
---

There is one page for both signing in and signing up.
It starts with the email, then shows the right next step on its own.

## What people can do

- Choose Individual or Organization, then enter an email.
- If the email already has an account, enter a password to sign in.
- If it does not, enter a name and a password to create an account.
- Continue with Google instead (see [Google sign-in](/accounts/google-sign-in/)).
- Open "Forgot password?" from the sign-in step (see [Password reset](/accounts/password-reset/)).

## How it works

```mermaid
flowchart TD
  A[Open sign in or sign up] --> B[Pick type and enter email]
  B --> C{Account exists?}
  C -- yes --> D[Enter password]
  D --> E[Signed in]
  C -- no --> F[Enter name and password]
  F --> G{Organization?}
  G -- yes --> H[Account and draft organization created]
  G -- no --> I[Account created]
  H --> J[Go to organization setup]
  I --> K[Go back or home]
  E --> K
```

1. Both `/auth/signin` and `/auth/signup` open the same page.
   Which one a visitor used makes no difference.
2. The email step calls `GET /auth/check-email` to learn whether an account exists.
3. For an existing account the page shows the email (locked) and a password field, then calls `POST /auth/signin`.
4. For a new email the page shows a name field ("Full name" or "Organization name") and a password field with a strength meter, then calls `POST /auth/signup`.
5. The server saves the password only as a one-way hash, generates a unique username, and sets the `Token` cookie.
6. An individual goes back to the page they came from, or to the home page.
7. A new organization goes to `/organization/setup`.
   The sign-up also created a draft organization record that stays hidden from everyone else until its required details are filled in.

## Rules and limits

- The email must be a valid address.
- The sign-up form asks for a password of at least 8 characters, with one digit, one lowercase letter and one uppercase letter.
- A name may contain only letters and single spaces.
- A second sign-up with an email that already exists is refused with a 409 message.
- Account type is chosen on the first step and saved on a new account.
  An existing account keeps its saved type when its owner signs in.
- Pages that open this page can pass a return path, so a visitor lands back where they started.
  Only paths on this site are accepted, and never another `/auth` page.
- A signed-in visitor who opens any auth page is sent to the home page.

## Where it lives

| Piece | Where |
| --- | --- |
| Screen | [Auth.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/pages/Auth.tsx) |
| Submit hook | [useAuth.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/hooks/useAuth.ts) |
| API routes | `GET /auth/check-email`, `POST /auth/signup`, `POST /auth/signin` |
| Service | [auth.service.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/auth/auth.service.ts) |
| Tables | `users`, `organizations` |

## Related

- [Accounts overview](/accounts/overview/)
- [Google sign-in](/accounts/google-sign-in/)
- [Password reset](/accounts/password-reset/)
- [Account data](/accounts/account-data/)
- [Setup and editing](/organizations/setup-and-editing/)
- [State and session](/web-app/state-and-session/)
