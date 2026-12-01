---
title: State and session
description: What the web app keeps in Redux and Zustand, and how route guards use the signed-in flag.
sidebar:
  order: 4
---

The web app remembers who is signed in with a small Redux store.
Route guards read that store to decide who may see a page.

## What people can do

- Reload the page and stay signed in while the server still accepts the session.
- Be sent to sign in when they open a signed-in page without an account.
- Be sent home when they open a sign-in page while already signed in.

## How it works

### Redux user slice

The store has one slice, `user`, saved with redux-persist.
It starts as `{ isLoggedIn: false }`.
When the API returns a user, `updateUserData` merges those fields in, for example name, email, account type and profile details.
`resetUserData` returns it to signed out.
`selectIsLoggedIn` and `selectUser` read it.

The `isLoggedIn` flag is the web app's single source of truth for "signed in".
The server's session cookie is not readable by page code.
The server decides what a request may do.

### Zustand loading flag

A small Zustand store, `useAuthStore`, holds one boolean, `isLoading`.
It only drives spinners on some form buttons.
It holds no user or session data.

### Route guards

```mermaid
flowchart TD
    A["Open a page"] --> B["SessionBootstrap"]
    B --> C{"Guard on route?"}
    C -->|"RequireSignIn"| D{"Signed in?"}
    D -->|"No"| E["/auth/signin"]
    D -->|"Yes"| F["Show page"]
    C -->|"DonotRenderWhenLoggedIn"| G{"Signed in on load?"}
    G -->|"Yes"| H["/"]
    G -->|"No"| F
    C -->|"None"| F
```

- **SessionBootstrap** wraps the whole app.
  It shows the loading screen while it checks a saved sign-in against `GET /user/profile`.
  See [Data flow](/web-app/data-flow/).
- **RequireSignIn** wraps `/user/setup`, `/events/mine` and the three event management pages.
  A signed-out visitor is redirected to `/auth/signin`.
- **DonotRenderWhenLoggedIn** wraps the sign-in, sign-up, forgot-password and reset-password pages.
  If the person was already signed in when the page mounted, they are redirected to `/`.
  It reads the flag once at mount, so a sign-in that succeeds on the page does not fight the page's own redirect.
- **OrganizationSetupGate** is a page-level check, not a route guard.
  Pages for organizations use it to show an explanation when the account is not an organization or its profile is still a draft.

## Rules and limits

- A saved sign-in is only trusted after the server check at startup.
- A 401 from the API resets the user slice.
- Cached API responses are dropped when the signed-in identity changes.
  See [Data flow](/web-app/data-flow/).
- Do not read auth state from cookies in page code.
  Use `selectIsLoggedIn`.

## Where it lives

| Piece | Where |
| --- | --- |
| Store | [`app/store/store.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/store/store.ts) |
| User slice | [`app/store/slices/userSlice.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/store/slices/userSlice.ts) |
| Loading flag | [`app/store/useAuth.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/store/useAuth.ts) |
| SessionBootstrap | [`SessionBootstrap.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/components/SessionBootstrap.tsx) |
| RequireSignIn | [`RequireSignIn.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/components/RequireSignIn.tsx) |
| DonotRenderWhenLoggedIn | [`DonotRenderWhenLoggedIn.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/components/DonotRenderWhenLoggedIn.tsx) |

## Related

- [Data flow](/web-app/data-flow/)
- [Pages and routes](/web-app/pages-and-routes/)
- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
