---
title: Home page
description: The sections of the KarmaCircle landing page, in the order a visitor sees them.
sidebar:
  order: 2
---

The home page at `/` introduces KarmaCircle and points visitors to organizations, events and sign up.
It is the only page that is not lazy-loaded, because it is the first thing most people open.

## What people can do

- Read what KarmaCircle is and follow the main call to action.
- Scroll through a four-step explanation of how a drive works.
- Look at a moving row of sample drive cards.
- Find the project's open-source pages on GitHub.
- Use the footer to reach organizations, events, sign in and the GitHub resources.

## How it works

The page is built from these parts, top to bottom.

```mermaid
flowchart TD
    A["Navbar and hero"] --> B["How it works"]
    B --> C["Drives rail"]
    C --> D["Open source"]
    D --> E["Footer"]
```

1. **Navbar and hero.** The headline says KarmaCircle connects NGOs, charities and you, with one short paragraph under it.
   The main button reads "Sign up Today !" and opens `/auth/signup` for a signed-out visitor.
   For a signed-in visitor it reads "Explore our organizations" and opens `/organizations`.
   The navbar's own Sign Up button hides while this hero button is on screen.
2. **How it works.** A heading, a short intro, an example box and a "Start a drive" button that opens `/auth/signup`.
   Beside them is a four-step list: a club posts a drive, the circle sees it, people fund it, the impact goes on record.
3. **Drives rail.** A row of sample drive cards that drifts sideways on its own.
   Each card shows a cover photo, category, title, organizer, summary, place, days left and a funding bar.
   The cards are illustrative sample content, and the section says so on the page.
   They are not fetched from the API.
4. **Open source.** A dark card titled "Built in the open, by the people using it".
   It lists three ways to help (build, shape, pass it on) and two buttons: GitHub's contribute page and the repository.
5. **Footer.** Link groups for quick starts (organizations, sign in or sign up, events), resources (the GitHub repository and setup guides) and social accounts.

Behind the scenes the page also does one job: if the `OAuthLoginInitiated` cookie is present, it finishes a Google sign-in.
It then shows a toast, stores the user in Redux and, if the visitor had been on another page first, returns them there.
See [Google sign-in](/accounts/google-sign-in/).

## Rules and limits

- The hero, how-it-works and open-source copy is static text from a constants file.
  Nothing on the page except the Google sign-in step calls the API.
- Sections fade in as they scroll into view.
  Under the browser's reduced-motion setting they appear without animation, and the drives rail does not drift.
- The hero grid background is plain CSS gradients, not a canvas.
- The page sets its title to "KarmaCircle", a description and a canonical link to the main site address.

## Not built yet

- A live drives feed.
  The drives rail is sample content until a public drives endpoint exists.
- A newsletter sign-up.
  The footer field does not store anything yet.

## Where it lives

| Piece | Where |
| --- | --- |
| Page | [`features/landing-home/pages/Home.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/pages/Home.tsx) |
| Hero | [`Landing.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/components/Landing.tsx) |
| How it works | [`HowItWorks.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/components/HowItWorks.tsx) |
| Drives rail | [`DrivesRail.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/components/DrivesRail.tsx) |
| Open source | [`OpenSource.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/components/OpenSource.tsx) |
| Copy and sample data | [`constants/landingContent.ts`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/features/landing-home/constants/landingContent.ts) |
| Footer | [`components/footer/Footer.tsx`](https://github.com/karmacircleCommunity/KarmaCircle/blob/main/apps/web/src/components/footer/Footer.tsx) |

## Related

- [Pages and routes](/web-app/pages-and-routes/)
- [Design system](/web-app/design-system/)
- [Google sign-in](/accounts/google-sign-in/)
