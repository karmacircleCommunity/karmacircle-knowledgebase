---
title: Data flow
description: How the web app starts up and how data gets from the API to the screen and back.
sidebar:
  order: 3
---

The web app reads data with SWR and writes data through one service file.
Before any page shows, the app restores the saved session and checks it with the server.

## What people can do

- Open the app already signed in, if their session is still valid.
- See lists and pages load from the API, and see them refresh in place.
- Get a toast when an action succeeds or fails.
- Be signed out cleanly when the server rejects their session.

## How it works

### Startup order

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Redux store
    participant G as SessionBootstrap
    participant A as API
    B->>S: Create store
    S->>S: Load saved user
    B->>G: Mount after load
    alt Saved user is signed in
        G->>A: GET /user/profile
        A-->>G: User or 401
        G->>S: Update or reset user
    end
    G->>B: Render the app
```

1. `app/index.tsx` creates the Redux store and wraps the app in the Helmet provider.
2. `PersistGate` waits for redux-persist to load the saved user.
   A loading screen shows meanwhile.
3. `SessionBootstrap` runs `restoreSession()`.
   If the saved user is signed out, it does nothing.
   If signed in, it calls `GET /user/profile`.
4. A good answer refreshes the user in Redux.
   A 401 resets it to signed out.
   Network or server errors do not sign anyone out.
5. Only then does the router render.
   Route guards and the navbar can trust the signed-in flag.

### Reads

Pages read with `useSWR(url, fetcher)`.
The fetcher in `utils/Fetcher.ts` is an axios `GET` that sends cookies.
Endpoint URLs come from `services/ApiEndpoints.ts`, built from the `VITE_API_URL` environment variable.
Lists such as events and organizations use `usePagedList`, a wrapper over SWR's infinite loader, with endless scroll.
The dashboard re-reads every 60 seconds.

### Writes

Writes are functions in `services/KarmaCircleApi.ts`, for example `LoginUser`, `JoinEvent` and `UpdateEvent`.
Each calls axios with cookies and returns the response instead of throwing.
The page checks the status and shows a toast through `showSuccessToast` or `showErrorToast`.
After a write, the page asks SWR to re-read what changed.

### A 401

When a read or the profile update gets a 401, `clearRejectedSession` resets the Redux user to signed out.
It only does so if the user in the store is still the one that made the request, so a fresh sign-in is not undone by a late answer.
Joining an event also resets the user on a 401 and sends the visitor to sign in.

### Cache clearing on account change

SWR responses belong to whoever fetched them, for example an event's meeting link.
`onViewerChange` in `app/store/viewerIdentity.ts` watches the signed-in identity (the account's email, or empty for a visitor).
When it changes, `store.ts` calls SWR's `unload()` and the pages on screen fetch again.
This covers sign in, sign up, sign out, a rejected session and one account replacing another.
Edits to the same account do not clear the cache.

## Rules and limits

- Add new calls to `KarmaCircleApi.ts`, not to `ApiConnector.ts`.
- Compare status codes through the `STATUSCODE` constants.
- There are no axios interceptors.
  Retries are SWR's defaults.
- The API checks authorization.
  The web app only hides or shows controls.

## Where it lives

| Piece | Where |
| --- | --- |
| Startup | [`app/index.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/index.tsx) |
| Session check | [`restoreSession.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/authentication/utils/restoreSession.ts) |
| SWR fetcher | [`utils/Fetcher.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/utils/Fetcher.ts) |
| Write functions | [`services/KarmaCircleApi.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/services/KarmaCircleApi.ts) |
| Endpoint URLs | [`services/ApiEndpoints.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/services/ApiEndpoints.ts) |
| 401 handling | [`utils/clearRejectedSession.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/utils/clearRejectedSession.ts) |
| Cache clearing | [`app/store/viewerIdentity.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/store/viewerIdentity.ts) and [`store.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/store/store.ts) |
| Paged lists | [`hooks/usePagedList.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/hooks/usePagedList.ts) |
| API route | `GET /user/profile` |

## Related

- [State and session](/web-app/state-and-session/)
- [Errors and loading](/web-app/errors-and-loading/)
- [Sign up and sign in](/accounts/sign-up-and-sign-in/)
