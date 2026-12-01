---
title: Performance and SEO
description: How the web app splits its code, sets page titles and meta tags, and reports analytics.
sidebar:
  order: 7
---

The web app is built with Vite.
It loads each page's code on demand and sets titles and meta tags per page.

## What people can do

- Open the home page without downloading code for other pages.
- See a clear tab title on each page.
- Share the site and get a title and description in link previews.

## How it works

### Lazy-loaded routes

Each routed page except the home page is a `React.lazy` import in `route.ts`, so it becomes its own file that downloads the first time it is opened.
The routes sit inside a `Suspense` boundary that shows the app loading screen while a page's code arrives.
Pages must not be imported statically from main-bundle code, or they would join the main file again.

### Page titles and meta tags

- `index.html` sets the default title "KarmaCircle", a description, Open Graph and Twitter tags, a theme colour, `robots` index and follow, and a manifest link.
- `robots.txt` allows all crawlers.
- Routes in `routesConfig.tsx` can carry a `title`.
  The app renders it as `KarmaCircle | <title>`.
  Used for Create event, Edit event, Attendees, My events, Organization and Dashboard.
- Pages that set their own title and description with `react-helmet-async`: Home, Organizations, Events, event detail, Sign In, Forgot Password, Reset Password, profile setup, organization setup and the 404 page.
- The home page and sign-in pages also set a canonical link.

### Analytics

`@vercel/analytics` and `@vercel/speed-insights` are mounted once, inside the provider tree in `app/index.tsx`.

### Fonts, scrolling and motion

- Outfit and Poppins load from Google Fonts with `display=swap`, with preconnect hints.
- Smooth scrolling with Lenis is skipped for touch devices and for people who prefer reduced motion.
  They get native scroll.
- Animations are skipped under reduced motion.

## Rules and limits

- Add a new page as a lazy import in `route.ts`, then a route in `routesConfig.tsx`.
- Give each new public page a title and description.
- Use the `title` field on a route for pages that do not set their own.

## Where it lives

| Piece | Where |
| --- | --- |
| Lazy imports | [`app/routes/route.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/routes/route.ts) |
| Route titles and Suspense | [`routesConfig.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/routes/routesConfig.tsx) and [`App.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/App.tsx) |
| Default meta tags | [`apps/web/index.html`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/index.html) |
| Directory titles | [`ComponentHelmet.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/components/ComponentHelmet.tsx) |
| Analytics | [`app/index.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/app/index.tsx) |
| Build config | [`vite.config.mjs`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/vite.config.mjs) |

## Related

- [Pages and routes](/web-app/pages-and-routes/)
- [Errors and loading](/web-app/errors-and-loading/)
