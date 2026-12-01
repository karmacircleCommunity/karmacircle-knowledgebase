---
title: Password reset
description: How someone who forgot their password gets an emailed link and sets a new one.
sidebar:
  order: 4
---

A person who forgot their password asks for a reset link by email, then chooses a new password.

## What people can do

- Open "Forgot password?" from the sign-in step and enter their email.
- Follow the emailed link and set a new password.
- Sign in with the new password straight away.

## How it works

```mermaid
sequenceDiagram
  actor U as Visitor
  participant W as Web app
  participant A as API
  participant E as Email
  U->>W: Enter email
  W->>A: Request reset
  A-->>W: Same answer for any email
  A->>E: Send reset link
  E-->>U: Email with link
  U->>W: Open link and set new password
  W->>A: Send token and new password
  A->>A: Save password, end all sessions
  A-->>W: Success
  W-->>U: Go to sign in
```

1. `/auth/forgot-password` asks for an email.
   The email typed on the sign-in step is carried over.
2. `POST /auth/forgot-password` answers the same way whether or not the email has an account.
3. If an account exists, the API emails a link to `/auth/reset-password/<token>`.
4. The link is valid for 1 hour and can be used once.
5. On the reset page the visitor types the new password twice.
6. `POST /auth/reset-password` saves the new password, uses up the link, and signs the account out on every device.
7. The visitor is sent to the sign-in step with their email already filled in.

## Rules and limits

- The reset form asks for the same password as sign-up: at least 8 characters, with a digit, a lowercase and an uppercase letter.
- An expired or already used link is refused and a new one must be requested.
- Only a hash of the token is stored; the real token exists only in the email.
- Resetting does not sign anyone in by itself.
- The reset pages are only for signed-out visitors.
- After a reset the visitor is not returned to the page they first wanted.

## Where it lives

| Piece | Where |
| --- | --- |
| Request page | [ForgotPassword.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/pages/ForgotPassword.tsx) |
| Reset page | [ResetPassword.tsx](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/pages/ResetPassword.tsx) |
| API routes | `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Service | [auth.service.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/auth/auth.service.ts) |
| Table | `users` |

## Related

- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
- [Account data](/accounts/account-data/)
