---
title: Accounts overview
description: The two account types, how a sign-in session works, and a map of the account pages.
sidebar:
  order: 1
---

A KarmaCircle account is one login that is either an individual or an organization.
Everyone signs in the same way, and the account type decides what they can do next.

## What people can do

| Account type | What it is for |
| --- | --- |
| Individual | Browse and join events, follow organizations, keep a small personal profile. |
| Organization | Everything an individual can do, plus a public organization profile and hosting events. |

- Create an account with an email and password, or with Google.
- Sign in, sign out, and reset a forgotten password.
- Edit an individual profile (bio, city, address).
- An organization account also gets a draft organization record when it signs up with email, to fill in at `/organization/setup`.

## How a session works

```mermaid
flowchart TD
  A["Sign in<br/>or sign up"] --> B["Server sets<br/>Token cookie"]
  B --> C["Browser sends<br/>cookie each request"]
  C --> D{Still valid?}
  D -- yes --> E[Request allowed]
  D -- no --> F[Signed out]
  G["Logout or<br/>password reset"] --> H["All sessions<br/>ended"]
  H --> F
```

1. Signing in or signing up makes the server send back a secure `httpOnly` cookie named `Token`.
   Page scripts cannot read it.
2. The browser sends that cookie with every request to the API.
3. The server accepts the request while the cookie is still valid.
   A session lasts 30 days.
4. Logging out ends the session on every device the person is signed in on, not just the current one.
5. Resetting a password also ends sessions on every device.
6. When the web app starts, it asks the API for the current profile to confirm that the remembered sign-in is still good.
   If the server says no, the app treats the visitor as signed out.

## Not built yet

- Account deletion.
- Changing your email.
- A change-password page.

## Pages in this section

| Page | Covers |
| --- | --- |
| [Sign up and sign in](/accounts/sign-up-and-sign-in/) | The single email-first page. |
| [Google sign-in](/accounts/google-sign-in/) | Continue with Google. |
| [Password reset](/accounts/password-reset/) | Forgot password and the emailed link. |
| [Profile](/accounts/profile/) | The individual profile page and page guards. |
| [Account data](/accounts/account-data/) | The `users` table and what is never sent to the browser. |

## Where it lives

| Piece | Where |
| --- | --- |
| Auth routes | `/auth/...` in [auth.routes.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/auth/auth.routes.ts) |
| Auth service | [auth.service.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/auth/auth.service.ts) |
| Cookie settings | [auth.cookies.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/auth/auth.cookies.ts) |
| Web feature | [apps/web/src/features/authentication](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication) |
| Table | `users` |

## Related

- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
- [State and session](/web-app/state-and-session/)
- [API conventions](/platform/api-conventions/)
