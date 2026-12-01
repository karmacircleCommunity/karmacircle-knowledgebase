---
title: Account data
description: The users table fields that matter to the product, and what is never sent to the browser.
sidebar:
  order: 6
---

Every login, individual or organization, is one row in the `users` table.
An organization's public record lives in its own table.

## What people can do

- See their own account details after signing in.
- Nobody can read another person's account through the API.

## How it works

```mermaid
flowchart LR
  A[users row] --> B[Remove private fields]
  B --> C[Own account details]
  C --> D[Sent to the browser]
```

1. The API loads the signed-in person's own row.
2. It removes the private fields.
3. Only what remains is sent back, and only to that person.

## Fields that matter

| Field | Meaning |
| --- | --- |
| `user_type` | `individual` or `organization`. |
| `user_name` | Unique username, generated automatically at sign-up. |
| `email` | Unique. The identity of the account. |
| `name` | Display name. |
| `phone` | Optional. |
| `description` | Bio. |
| `address` | Line 1, line 2, city, state, country and pincode, saved together. |
| `profile_picture`, `banner_picture` | Image URLs. |
| `has_completed_profile` | Whether the profile was marked complete. |
| `cart` | Shop items the person added. |
| `created_at` | When the account was made. |

## Rules and limits

- Account type is either `individual` or `organization`, enforced by the database.
- Email and username are each unique.
- The password is stored only as a one-way hash, so nobody can read it back.
- These are never returned to the browser: the password, the internal row id, session-ending data and password-reset data.
- Account responses carry only the owner's own details.

## Where it lives

| Piece | Where |
| --- | --- |
| Table definition | [user.model.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/users/user.model.ts) |
| Cleaning responses | `sanitize` in [user.service.ts](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/src/modules/users/user.service.ts) |
| Spec | [users.md](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/api/docs/specs/users.md) |

## Related

- [Accounts overview](/accounts/overview/)
- [Profile](/accounts/profile/)
- [Database](/platform/database/)
- [Organization data](/organizations/organization-data/)
