---
title: Errors and loading
description: What the web app shows when a page fails, is missing, is loading, is empty or the browser is offline.
sidebar:
  order: 6
---

The web app has a few shared ways to tell people what is happening: an error boundary, a 404 page, loading screens and skeletons, empty states and toasts.

## What people can do

- Reload a page that failed to load.
- Get back to the home page, organizations or events from a 404.
- See placeholders in the shape of the content while it loads.
- Retry a failed list or page.
- Read short toast messages after an action.

## How it works

### Error boundary

`RouteErrorBoundary` wraps all routes.
If a page throws while rendering, or its code file cannot be downloaded, it shows "This page could not load" with a Reload button.
Moving to another address clears the error.
Errors outside the routes, such as in providers, are not caught.

### 404 page

The `*` route shows "This page isn't here." with the navbar and footer, a button back to home and links to organizations and events.
An unknown event or organization address shows a matching in-page "not found" block in the same style.

### Loading

| Where | What shows |
| --- | --- |
| App start | A full-screen `AppLoading` with the wordmark and a spinner, while saved state loads, the session is checked or a page's code downloads |
| Organization and event lists | Skeleton cards shaped like the real cards on first load, and a row of them while the next page loads |
| Event page | `DetailedEventSkeleton` |
| Filter or search change | The old cards stay on screen, dimmed, until the new ones arrive |
| Dashboard | A "Loading your dashboard" message |
| Buttons | A spinner replaces the label while a request runs |

Skeletons are hidden from screen readers and each region announces loading once.
The shimmer stops under the browser's reduced-motion setting.

### Empty and failed lists

- A directory filtered to nothing shows "Nothing matches that yet".
  With no filters it shows "No organizations here yet" or "No upcoming events yet" and a short hint.
- A failed list shows an error block with a "Try again" button.
- The dashboard shows "We couldn't load your dashboard" if its request fails.
- The attendees page shows "Nobody has joined yet" for an empty list.

### Toasts

Toasts use react-toastify through `showSuccessToast`, `showErrorToast`, `showWarningToast` and `showInfoToast`.
They appear at the top centre for 2 seconds and use the status colours.
A success with no message shows nothing.
An error with no message shows "Something went wrong. Please try again."

### Offline

If the browser reports it is offline, the toast helpers show one message instead: "Please check your internet connection".
A `Button` that links somewhere renders as a plain button while offline, so it does nothing instead of leading to a dead page.
There is no offline banner.

## Rules and limits

- Use the toast helpers, never `toast.success` or `toast.error` directly.
- Build placeholders from the shared `Skeleton` components, not custom shimmers.
- Error and empty blocks that report a failure carry `role="alert"`.

## Where it lives

| Piece | Where |
| --- | --- |
| Error boundary | [`RouteErrorBoundary.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/error-handling/components/RouteErrorBoundary.tsx) |
| 404 page | [`Error404.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/error-handling/pages/Error404.tsx) |
| App loading screen | [`AppLoading.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/components/AppLoading.tsx) |
| Skeletons | [`components/skeleton/`](https://github.com/karmacircleCommunity/KarmaCircle/tree/main/apps/web/src/components/skeleton) |
| Toast helpers | [`utils/Toasts.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/utils/Toasts.ts) |
| Offline check | [`utils/CheckInternetConnection.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/utils/CheckInternetConnection.ts) |

## Related

- [Data flow](/web-app/data-flow/)
- [Design system](/web-app/design-system/)
